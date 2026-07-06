import urllib.request
import json
import zipfile
import io
import os
import sys

def download_and_extract(package_name, target_dir):
    print(f"Fetching metadata for {package_name}...")
    url = f"https://pypi.org/pypi/{package_name}/json"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    
    with urllib.request.urlopen(req) as response:
        metadata = json.loads(response.read().decode('utf-8'))
        
    # Find the wheel url
    wheel_url = None
    for release in metadata['urls']:
        if release['packagetype'] == 'bdist_wheel':
            wheel_url = release['url']
            break
            
    if not wheel_url:
        # Fallback to source dist if no wheel is found
        for release in metadata['urls']:
            if release['packagetype'] == 'sdist':
                wheel_url = release['url']
                break
                
    if not wheel_url:
        print(f"Could not find download URL for {package_name}")
        return False
        
    print(f"Downloading {package_name} from {wheel_url}...")
    wheel_req = urllib.request.Request(wheel_url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(wheel_req) as response:
        file_bytes = response.read()
        
    print(f"Extracting {package_name} to {target_dir}...")
    with zipfile.ZipFile(io.BytesIO(file_bytes)) as z:
        z.extractall(target_dir)
        
    print(f"Successfully installed {package_name}!")
    return True

def main():
    target_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".venv", "Lib", "site-packages"))
    
    if not os.path.exists(target_dir):
        print(f"Target directory {target_dir} does not exist.")
        sys.exit(1)
        
    packages = ["asn1crypto", "scramp", "pg8000"]
    for pkg in packages:
        try:
            download_and_extract(pkg, target_dir)
        except Exception as e:
            print(f"Failed to install {pkg}: {str(e)}")
            sys.exit(1)
            
    print("All packages installed successfully!")

if __name__ == "__main__":
    main()
