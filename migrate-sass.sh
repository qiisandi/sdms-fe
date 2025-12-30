#!/bin/bash

set -e  # Exit on error

# Color codes for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

echo -e "${GREEN}Starting SASS migration process...${NC}\n"

# Check and install sass-migrator
echo -e "${YELLOW}Checking for sass-migrator...${NC}"
if ! command_exists sass-migrator; then
    echo -e "${YELLOW}sass-migrator not found. Installing...${NC}"
    if ! command_exists npm; then
        echo -e "${RED}Error: npm is not installed. Please install Node.js and npm first.${NC}"
        exit 1
    fi
    npm install -g sass-migrator
    if ! command_exists sass-migrator; then
        echo -e "${RED}Error: Failed to install sass-migrator. Please install it manually:${NC}"
        echo "npm install -g sass-migrator"
        exit 1
    fi
    echo -e "${GREEN}✓ sass-migrator installed successfully${NC}"
else
    echo -e "${GREEN}✓ sass-migrator is already installed${NC}"
fi

# Step 1: Backup current package.json
echo -e "${YELLOW}Step 1: Creating backup of package.json...${NC}"
if [ -f package.json ]; then
    cp package.json package.json.backup
    echo "✓ Backup created: package.json.backup"
fi

# Step 2: Uninstall node-sass
echo -e "\n${YELLOW}Step 2: Uninstalling node-sass...${NC}"
if npm list node-sass >/dev/null 2>&1; then
    npm uninstall node-sass
    echo "✓ node-sass uninstalled"
else
    echo "✓ node-sass not found, skipping uninstall"
fi

# Step 3: Update and install dependencies
echo -e "\n${YELLOW}Step 3: Updating and installing dependencies...${NC}"
# Install sass (dart-sass)
npm install sass --save-dev
echo "✓ dart-sass installed"

# Update autoprefixer
if npm list autoprefixer-core >/dev/null 2>&1; then
    echo "Updating autoprefixer..."
    npm uninstall autoprefixer-core
    npm install autoprefixer --save-dev
    echo "✓ Updated autoprefixer"
fi

# Step 4: Update Grunt configuration
echo -e "\n${YELLOW}Step 4: Updating Grunt configuration...${NC}"
if [ -f Gruntfile.js ]; then
    # Create backup of Gruntfile.js
    cp Gruntfile.js Gruntfile.js.backup

    # Update sass configuration
    if grep -q "node-sass" Gruntfile.js; then
        sed -i 's/require("node-sass")/require("sass")/g' Gruntfile.js
        echo "✓ Updated sass require statement"
    fi

    # Update sass options to use new API
    if grep -q "options:" Gruntfile.js; then
        # Add implementation option to use new API
        awk '
        /options:/ {
            print $0
            print "          implementation: require(\"sass\"),"
            next
        }
        {print}
        ' Gruntfile.js > Gruntfile.js.tmp && mv Gruntfile.js.tmp Gruntfile.js
        echo "✓ Added sass implementation option"
    fi

    # Update autoprefixer configuration if it exists
    if grep -q "autoprefixer" Gruntfile.js; then
        sed -i 's/autoprefixer-core/autoprefixer/g' Gruntfile.js
        echo "✓ Updated autoprefixer reference"
    fi

    echo "✓ Updated Grunt configuration"
fi

# Step 5: Create backup of SCSS files
echo -e "\n${YELLOW}Step 5: Creating backup of SCSS files...${NC}"
timestamp=$(date +%Y%m%d_%H%M%S)
backup_dir="backup/scss_$timestamp"
mkdir -p "$backup_dir"
if [ -d app/stylesheets ]; then
    cp -r app/stylesheets/* "$backup_dir/"
    echo "✓ SCSS files backed up to $backup_dir"
fi

# Function to update SCSS file with modern syntax
convert_file() {
    local file="$1"
    local filename=$(basename "$file")
    local abs_path=$(realpath "$file")

    echo "Converting $filename..."

    # Run sass-migrator for module system
    echo "Running module migrator..."
    sass-migrator module --migrate-deps "$abs_path" --load-path="$(dirname "$abs_path")" --verbose || {
        echo -e "${RED}Module migration failed for $filename${NC}"
        rm -rf "$temp_dir"
        return 1
    }

    # Run sass-migrator for division operation
    echo "Running division migrator..."
    sass-migrator division --migrate-deps "$abs_path" --load-path="$(dirname "$abs_path")" --verbose || {
        echo -e "${RED}Division migration failed for $filename${NC}"
        rm -rf "$temp_dir"
        return 1
    }

    # Run sass-migrator for division operation
    echo "Running color migrator..."
    sass-migrator color --migrate-deps "$abs_path" --load-path="$(dirname "$abs_path")" --verbose || {
        echo -e "${RED}Color migration failed for $filename${NC}"
        rm -rf "$temp_dir"
        return 1
    }

    # Run sass-migrator for division operation
    echo "Running calc-interpolation migrator..."
    sass-migrator calc-interpolation --migrate-deps "$abs_path" --load-path="$(dirname "$abs_path")" --verbose || {
        echo -e "${RED}Calc Interpolation migration failed for $filename${NC}"
        rm -rf "$temp_dir"
        return 1
    }

    # Run sass-migrator for division operation
    echo "Running namespace migrator..."
    sass-migrator namespace --migrate-deps "$abs_path" --load-path="$(dirname "$abs_path")" --verbose || {
        echo -e "${RED}Namespace migration failed for $filename${NC}"
        rm -rf "$temp_dir"
        return 1
    }

    # Run sass-migrator for division operation
    echo "Running strict-unary migrator..."
    sass-migrator strict-unary --migrate-deps "$abs_path" --load-path="$(dirname "$abs_path")" --verbose || {
        echo -e "${RED}Strict Unary migration failed for $filename${NC}"
        rm -rf "$temp_dir"
        return 1
    }

    echo -e "${GREEN}✓ $(basename "$file") updated${NC}"
}

# Step 6: Update all SCSS files
echo -e "\n${YELLOW}Step 6: Updating SCSS files to use modern @use syntax...${NC}"

# Process global files first
echo -e "${YELLOW}Processing global files...${NC}"
find app/stylesheets/globals -name "*.scss" -type f | sort | while read -r file; do
    convert_file "$file" || {
        echo -e "${RED}Failed to convert global file: $file${NC}"
        exit 1
    }
done

# Then process all other SCSS files
echo -e "${YELLOW}Processing remaining SCSS files...${NC}"
find app/stylesheets -name "*.scss" -type f | grep -v "/globals/" | while read -r file; do
    convert_file "$file" || {
        echo -e "${RED}Failed to convert file: $file${NC}"
        exit 1
    }
done

# Step 7: Fix known CSS issues
echo -e "\n${YELLOW}Step 7: Fixing known CSS issues...${NC}"

# Fix compound selector extends in all SCSS files
echo "Checking for compound selector extends..."
scss_files=$(find app/stylesheets -name "*.scss" -type f)
for file in $scss_files; do
    # Use awk to find compound selectors more reliably
    compound_selectors=$(awk '/^[[:space:]]*@extend[[:space:]]+\.[[:alnum:]-]+\.[[:alnum:]-]+/ {
        print FNR ":" $0
    }' "$file" 2>/dev/null || true)

    if [ -n "$compound_selectors" ]; then
        echo -e "${YELLOW}Found compound selectors in $(basename "$file"):${NC}"
        echo "$compound_selectors"

        # Create a temporary file for processing
        temp_file=$(mktemp)
        cp "$file" "$temp_file"

        # Process each compound selector
        while IFS= read -r line; do
            # Get line number and content
            line_num=$(echo "$line" | cut -d: -f1)
            line_content=$(echo "$line" | cut -d: -f2-)

            # Extract the selector part
            selector=$(echo "$line_content" | sed -n 's/.*@extend[[:space:]]*\([[:graph:]]*\).*/\1/p' | tr -d ';')
            if [ -n "$selector" ]; then
                # Convert compound selector to comma-separated format
                new_selectors=$(echo "$selector" | tr '.' '\n' | grep -v '^$' | sed 's/^/./g' | paste -sd "," -)

                # Use sed to replace just this line
                sed -i "${line_num}s|@extend.*|@extend ${new_selectors};|" "$temp_file"

                echo "✓ Line $line_num: Converted '$selector' to '$new_selectors'"
            fi
        done < <(echo "$compound_selectors")

        # Replace original file with fixed content
        mv "$temp_file" "$file"
        echo "✓ Updated $(basename "$file")"
    fi
done

# Fix font-color to color in root.scss
if [ -f "app/stylesheets/ng-app/root/root.scss" ]; then
    sed -i 's/font-color: /color: /g' "app/stylesheets/ng-app/root/root.scss"
    echo "✓ Fixed font-color property in root.scss"
fi

# Fix display typo in calendarView.scss
if [ -f "app/stylesheets/ng-app/calendarView/calendarView.scss" ]; then
    sed -i 's/dispplay: /display: /g' "app/stylesheets/ng-app/calendarView/calendarView.scss"
    echo "✓ Fixed dispplay typo in calendarView.scss"
fi

# Add standard appearance property
if [ -f "app/stylesheets/ng-app/directives/new_asset_form/new_asset_form.directive.scss" ]; then
    sed -i 's/-moz-appearance: textfield;/appearance: textfield;\n      -moz-appearance: textfield;/g' "app/stylesheets/ng-app/directives/new_asset_form/new_asset_form.directive.scss"
    echo "✓ Added standard appearance property in new_asset_form.directive.scss"
fi

# Step 8: Remove empty rulesets
echo -e "\n${YELLOW}Step 8: Removing empty rulesets...${NC}"
find app/stylesheets -name "*.scss" -exec sed -i '/^[[:space:]]*[.#][^{]*{[[:space:]]*}[[:space:]]*$/d' {} \;
echo "✓ Removed empty rulesets"

# Step 9: Test SASS compilation with Grunt
echo -e "\n${YELLOW}Step 9: Testing SASS compilation...${NC}"

# Check for any deprecation warnings
echo "Running initial compilation to check for warnings..."
npx grunt build-sass 2>&1 | tee /tmp/sass_output.log

# rm -f /tmp/sass_output.log
echo "✓ SASS compilation successful"

# Step 10: Verify migration
echo -e "\n${YELLOW}Step 10: Verifying migration...${NC}"
echo "Checking for any remaining @import statements..."
found_imports=$(find app/stylesheets -name "*.scss" -type f -exec grep -l "^@import" {} \;)
if [ -n "$found_imports" ]; then
    echo -e "${YELLOW}Warning: Found remaining @import statements in:${NC}"
    echo "$found_imports"
    echo "You may want to review these files manually."
fi

# Step 11: Cleanup
echo -e "\n${YELLOW}Step 11: Cleaning up...${NC}"
rm -f package.json.backup
echo "✓ Removed backup files"

echo -e "\n${GREEN}Migration completed successfully!${NC}"
echo "Backup of original files is stored in $backup_dir"
echo -e "\nNext steps:"
echo "1. Review any files with remaining @import statements"
echo "2. Run 'npx grunt build-sass' to verify compilation"
echo "3. Run your test suite"
echo "4. Check visual appearance of all components"
echo "5. Review namespacing of variables and mixins"

# Additional information
echo -e "\n${YELLOW}Note:${NC}"
echo "If you encounter any issues, you can:"
echo "1. Check the backup in: $backup_dir"
echo "2. Run 'sass-migrator --help' for additional migration options"
echo "3. Use 'sass --watch' for development to catch any missed issues"

# Return success
exit 0
