#!/usr/bin/env bash
# Runs the end-to-end suite against a disposable Jellyfin container.
#
#   e2e/run-docker.sh <jellyfin image> <Jellyfin.Plugin.SettingsSearch.dll>
#
# Set E2E_DOCKER_NETWORK=host where Docker cannot publish ports (for example inside some containers).
# Set E2E_SCREENSHOTS=<dir> to save screenshots.
set -euo pipefail

image=$1
dll=$(realpath "$2")
root=$(cd "$(dirname "$0")/.." && pwd)
version=$(sed -n 's:.*<AssemblyVersion>\(.*\)</AssemblyVersion>.*:\1:p' "$root/plugin/Jellyfin.Plugin.SettingsSearch.csproj")
work=$(mktemp -d)
name="settings-search-e2e-$$"
url=http://127.0.0.1:8096
export JELLYFIN_URL=$url
export E2E_ADMIN_PASSWORD=${E2E_ADMIN_PASSWORD:-$(openssl rand -hex 16)}
export E2E_USER_PASSWORD=${E2E_USER_PASSWORD:-$(openssl rand -hex 16)}

cleanup() {
    status=$?
    if [ "$status" -ne 0 ]; then
        echo "::group::Jellyfin log"
        docker logs --tail 200 "$name" 2>&1 || true
        echo "::endgroup::"
    fi
    docker rm -f "$name" >/dev/null 2>&1 || true
    # The server writes as root; remove its files from inside a container.
    docker run --rm -v "$work:/work" --entrypoint /bin/rm "$image" -rf /work/config /work/cache >/dev/null 2>&1 || true
    rmdir "$work" 2>/dev/null || true
    exit "$status"
}
trap cleanup EXIT

if [ "${E2E_DOCKER_NETWORK:-}" = host ]; then network=(--network host); else network=(-p 127.0.0.1:8096:8096); fi
mkdir -p "$work/config" "$work/cache"
docker run -d --name "$name" "${network[@]}" -v "$work/config:/config" -v "$work/cache:/cache" "$image" >/dev/null

node "$root/e2e/server.mjs" setup "$url" "$work/config"
plugin_dir="/config/plugins/Jellyfin Settings Search_${version}"
docker exec "$name" mkdir -p "$plugin_dir"
docker cp "$dll" "$name:$plugin_dir/"
docker restart "$name" >/dev/null
node "$root/e2e/server.mjs" verify "$url"

# A dashboard restart reloads plugins in the same process, next to the previous copies of their
# assemblies. Settings Search must register with the current Injector again.
registrations() { docker logs "$name" 2>&1 | grep -c 'Registered Settings Search with JavaScript Injector' || true; }
[ "$(registrations)" -eq 1 ] || { echo "::error::Settings Search did not register after a cold start"; exit 1; }
node "$root/e2e/server.mjs" restart "$url"
for _ in $(seq 60); do
    [ "$(registrations)" -ge 2 ] && break
    if docker logs "$name" 2>&1 | grep -q 'Settings Search could not register'; then
        echo "::error::Settings Search could not register after an in-process restart"; exit 1
    fi
    sleep 2
done
[ "$(registrations)" -ge 2 ] || { echo "::error::Settings Search did not register after an in-process restart"; exit 1; }
node "$root/e2e/server.mjs" verify "$url"
node --test --test-concurrency=1 "$root/e2e/palette.e2e.cjs"
