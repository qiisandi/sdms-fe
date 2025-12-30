# SDMS-FE

![Node](https://img.shields.io/badge/node-20.8.1-red?style=for-the-badge)
![Angular](https://img.shields.io/badge/angular-1.7.8-9C312A?style=for-the-badge)
![Bower](https://img.shields.io/badge/bower-1.8.14-f77b07?style=for-the-badge)

This project contains the seperated front end code base of tr150_mev

- [SDMS-FE](#sdms-fe)
  - [Pre-requisites](#pre-requisites)
    - [Setting up](#setting-up)
      - [Steps to follow](#steps-to-follow)
  - [Environment URL Configuration](#environment-url-configuration)
  - [API Documentation](#api-documentation)
- [Release](#release)
  - [Weblogic Deployment (Local)](#weblogic-deployment-local)
  - [Creating New Releases](#creating-new-releases)


## Pre-requisites

Project will be using

- Git with Github for version control
- Redmine for project management and issue tracking
- Windows / MacOS / Linux operating systems

The following software is required to work with the repository.

Development:

1. AngularJS 1.7.8
2. NodeJS 12.x

This project currently works with:

![AngularJS](https://img.shields.io/static/v1?label=Angular+JS&message=1.7.8&color=red&&style=for-the-badge)
![Node JS](https://img.shields.io/static/v1?label=Node+JS&message=12.x&color=green&style=for-the-badge)

### Setting up

#### Steps to follow

-  [ ] Clone from repository
-  [ ] Install NodeJS

   `sudo apt-get install nodejs`
-  [ ] Install npm

   `sudo apt-get install npm`
-  [ ] Install Node:-

   `npm install node`
-  [ ] Install Bower:-

   `npm install bower`
-  [ ] Create Symbolic link:-

   `sudo ln -s /usr/bin/nodejs /usr/bin/node`

## Environment URL Configuration

**IMPORTANT** : Goto `config/env.example.json` and create `config/env.json` for Deveopment usage.

`config/env.json` file contains the end URLs for different environments. The following end URLs will be changed according to the different environment

- basePath
- apiBaseUrl
- mapUrlDay

For Staging and Production, this step is handled by Jenkins, never upload the `env.json`.

## API Documentation

Generate JavaScript API documentation from source code comments:

```bash
npm run docs
```

This creates HTML documentation in `doc/api/`. To view it locally:

```bash
npx serve doc/api
```

Then open http://localhost:3000 in your browser.

# Release
| ENV | PROCESS | BRANCH NAME | 
|--------|-------------|--------------|
| AIAS  | on release create | dev | 
| DC DEV  | on release create | dc-dev |
| DC TEST  | on release create | dc-test |
| DC PROD  | on release create | dc-prod |
| DC DR  | on release create | dc-dr | 
| DC DR Rehearsal  | on release create | dc-dr |

CI CD process on release will be fired to prepare the build for different environment. The branches are mentioed above for which environment, which branch needs to be used.

![alt text](https://github.com/qinvent/sdms-fe/blob/dev/public/release-process.png)

## Weblogic Deployment (Local)

1. Application installation
2. Follow the _Environemnt URL Configuration_ step to create `env.json`
3. Execute `npm run setup` from the root directory of the repository.
4. Generate sdms warfile in build folder after executing the following necessary command,

   - Execute `npm run war-prod` for production deployment
   - Execute `npm run war-stage` for staging deployment

5. Start weblogic
6. Deploy sdms.war manually

## Creating New Releases
1. We are maintaining the application version in semantic way. Need to update the version into the following files -
  - VERSION
  - app/index.html - Update the version like
  ```html
  SDMS.appVersion = "1.2.1";
  ```
2. Warfile will be generated with version name, it will fetch the version from VERSION file and the warfile will be named as sdms-VERSION.war. Ex: sdms-1.2.1.war
