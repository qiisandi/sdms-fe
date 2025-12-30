# SDMS-FE / Setting Up

## Prerequisites

1. [node](https://nodejs.org/en/) and [npm](https://www.npmjs.com/get-npm), npm is installed by default with nodejs

2. [Bower](https://bower.io/#install-bower) to handle front-end package dependencies. This has to be installed globally with npm install -g bower so that "bower" can be used directly in the terminal

---

## Application Setup Steps

Once the above prerequisites are available, do the following in order:

1. Clone this repository locally
2. Install bower `npm install bower`
3. Install grant `npm install grunt -g`
4. Execute `npm run setup` from the root directory of the repository
5. Execute `npm run start` to start the grunt server. You should be able to see the login page

#### Installing NPM in linux

1. Install NodeJS
   `sudo apt-get install nodejs`
2. Install npm
   `sudo apt-get install npm`
3. Install Node v20.x:-
   `npm install node`
4. Install Bower:-
   `npm install bower`
5. Create Symbolic link:-
   `sudo ln -s /usr/bin/nodejs /usr/bin/node`

---

## Running unit tests

1. Run `npm run karma-runner` to execute the unit tests via [Karma](https://karma-runner.github.io/latest/index.html).

## Karma/Jasmine Setup

Please refer to Karma-Jasmine Setup for detailed explanation

## Dealing with .gitignore Files/Folders

To retain local copies of any files/folders that are specified in .gitignore and to prevent them from being removed with each update from remote, follow the below steps.

1. Create the required files from the sample ones available (suffixed with .example).
2. Temporarily, comment the relevant files/folders from .gitignore.
3. The files will now be available for staging to commit. Stage them for commit. DO NOT COMMIT.
4. Execute this command to stage the file/folder for deletion while retaining the one on disk git rm --cached [-r] <file_or_folder_path>
5. The files will now be unstaged from commit.
6. Revert .gitignore to its original state.

