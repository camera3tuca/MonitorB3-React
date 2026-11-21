import os
import shutil
import zipfile

dist_dir = 'dist'
output_zip = 'public/monitorb3-web.zip'

# Exclude server bundles, secret keystores, chat attachments, and Play Console promotional graphics
# that are not used inside the web app runtime (keeping the zip well below WebIntoApp's 2 MB limit)
exclude_files = {
    'server.cjs',
    'server.cjs.map',
    'monitorb3-web.zip',
    'release.keystore',
    'developer-header.png',
    'developer-icon.png',
    'playstore-feature-graphic-1024x500.png',
    'playstore-icon-512.png',
    'screenshot-1-scanner.png',
    'screenshot-2-indicadores.png',
    'screenshot-3-ia-modelos.png',
    'screenshot-4-triple-screen.png',
    'sciencebit-logo-white.png',
    'sciencebit-logo-original.png',
    'sciencebit-logo-dark.png',
    'sciencebit-compact.png',
}

if not os.path.exists(dist_dir):
    print("dist directory does not exist, run build first.")
    exit(0)

os.makedirs('public', exist_ok=True)

with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as zipf:
    for root, dirs, files in os.walk(dist_dir):
        # Skip chat attachment folders (e.g., dist/assets/aistudio)
        rel_root = os.path.relpath(root, dist_dir)
        if rel_root.startswith(os.path.join('assets', 'aistudio')):
            continue

        for file in files:
            if file in exclude_files or file.endswith('.zip') or file.endswith('.keystore'):
                continue
            full_path = os.path.join(root, file)
            arcname = os.path.relpath(full_path, dist_dir)
            zipf.write(full_path, arcname)

size_bytes = os.path.getsize(output_zip)
size_mb = size_bytes / (1024 * 1024)
size_kb = size_bytes / 1024
print(f"Generated clean {output_zip} ({size_mb:.2f} MB / {size_kb:.0f} KB)")

if os.path.exists('dist'):
    shutil.copy2(output_zip, 'dist/monitorb3-web.zip')

