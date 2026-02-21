# Push to GitHub Instructions

After installing Git, run these commands in the terminal:

```powershell
# Navigate to project directory
cd "c:\Users\sowmy\OneDrive\Desktop\Web Content Analyzer"

# Initialize git repository
git init

# Configure git (replace with your GitHub email and name)
git config user.email "your-email@example.com"
git config user.name "Your Name"

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Web Content Analyzer with Hugging Face API"

# Add your GitHub repository as remote
git remote add origin https://github.com/sowmyaboppidi/Web-Content-Analyzer.git

# Push to GitHub (main branch)
git branch -M main
git push -u origin main
```

## If the repository already exists on GitHub:

```powershell
# Force push (use with caution - this will overwrite remote)
git push -f origin main
```

## Alternative: Use GitHub Desktop

Download GitHub Desktop: https://desktop.github.com/
- Open GitHub Desktop
- Click "Add" → "Add Existing Repository"
- Select: c:\Users\sowmy\OneDrive\Desktop\Web Content Analyzer
- Commit changes
- Click "Push origin"
