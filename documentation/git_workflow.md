For this project, we will follow the [Feature Branch Workflow](https://www.atlassian.com/git/tutorials/comparing-workflows/feature-branch-workflow) predominantly along with a few pointers from the [Git Flow](https://www.atlassian.com/git/tutorials/comparing-workflows/gitflow-workflow).

### Branch setup

1. The `dev` branch is the main development branch and will contain all reviewed and approved features and bug fixes.
2. The `staging` branch is setup to mirror the code version deployed to the staging environment. Currently there is no staging environment or `staging` branch.
3. The `master` branch is to be setup to mirror the code version deployed to the production environment.
4. The merge flow will be: `dev` -> [ `staging` ->] `master`

### Implementing new feature / bug fix

In the Feature Branch Workflow, implementing a new feature and developing a bug fix are treated similarly. The steps to do either is as listed below.

1. Pull the latest changes for the `dev` branch from the remote using,
   `git fetch -p` and `git pull origin dev`
   **Note: Make practice to run this command daily by going to `dev` branch.**

2. Checkout to a new feature / bug-fix branch. Branch name is to have a brief feature or bug-fix description and prefixed with 'be' for back-end and 'fe' for front-end implementation and the corresponding Redmine issue id. A `/` is to follow the 'be' or 'fe' prefix. Multi-word branch names are to be separated by hyphen `-` as delimiter. Single Redmine issue ID should be used in branch name mostly, especially for feature branches. Exceptions would be cases where multiple bug-fixes are implemented by a single branch, in which case either one or multiple Redmine issue IDs can be mentioned.

   Example: `git checkout -b fe/31245-mev-list-view` or `git checkout -b be/31246-mev-schema-update`

3. Make required changes for implementation.

4. Commit changes to local branch regularly.  
   Commit messages are to follow the following format:  
   **Refs #<Redmine_Issue_ID> - <Commit description>**  
   Example: `Refs #31245 - Implemented MEV List View API Integration`

5. Keep rebasing your local branch periodically on top of the `dev` branch,  
   `git rebase dev`

6. Push commits from local branch to corresponding branch in remote.
   `git push origin 31245_mev_list_view`

7. Regularly update feature/bug-fix branch with the latest updates to `dev`.

8. When all required changes are done or if any feedback is required on the code, MAKE SURE the feature branch is rebased on top of `dev` branch, then submit a pull request to `dev` branch to merge the feature/bug-fix branch (from CLI or Bitbucket Interface). Key in the appropriate reviewers. Choose the option to auto-close branch after pull request is merged.

9. Reviewers review the code and provide comments via Bitbucket itself.

10. If a branch is pending review and `dev` gets changed in the mean time, MAKE SURE rebase is done once again by either reviewer or owner of branch before merging into `dev`.

11. Once the suggested changes are done, reviewer approves code and merges branch to `dev` branch. A PR needs to be reviewed by atleast two reviewers. In case of changes to API specs, a FE reviewer should also be included.

### Staging and Production Merge Flows

1. When the `dev` branch is ready to be deployed to staging environment, a pull request is submitted to merge `dev` branch to the `staging` branch.
2. After the staging environment has been tested (CI test with Jenkins) and the Jenkins build is successful, `staging` branch is updated. **Note: This step is not in the current flow as production environment serves as staging as well.**
3. When the `staging` branch is ready to be deployed to production environment, a pull request is submitted to merge `staging` branch to the `master` branch.
4. After the production environment has been tested with the new release (CI test with Jenkins) and the Jenkins build is successful, `master` branch is updated. The HEAD of the `master` branch is tagged with version number **v[major].[minor].[patch]**

### Applying hot fix

1. When a bug is identified on production version and an urgent fix has to be deployed, a new hot fix branch is created from `master` branch. Branch naming convention will follow feature branch names, except that there will be an additional prefix 'hotfix'. Example: `hotfix/fe/39280-mileage-field-to-be-non-editable`
2. After implementing the changes, submit pull request to merge the hot-fix branch to `master` branch.
3. Once the CI test is passed and the merge is successful, the HEAD of the `master` branch is tagged with new version number, updated to reflect patch.
4. The hot-fix branch is then merged (or cherry-picked) to `dev` and `staging` branches via pull requests.

### Merge policy

Refer to [this wiki](https://bitbucket.org/qinvent/tr150_mev/wiki/BitBucket%20PR%20Merge%20Policies) for guidelines on our current merge policy.

### Commit Message Guidlines

Refer to [this article](https://chris.beams.io/posts/git-commit/) for guidelines on writing good commit messages.
