## Common Coding Standards

1. Consistent indentation style. Use spaces, NOT TABS. Standardize on either 2 spaces or 4 spaces.
2. Follow DRY principle - _Every piece of knowledge must have a single, unambiguous, authoritative representation within a system_
3. Consistent temporary variable names for loop iterators, file objects, etc.

---

## Front-end Specific Coding Standards

### File Naming Conventions

- The style here is borrowed heavily from [John Papa AngularJS Style Guide](https://github.com/johnpapa/angular-styleguide)

The naming convention used:

- for files:
  - `xxx.js`: module declaration & state info
  - `xxx_controller.js`: controller of the module
  - `xxx_service.js`: service of the module
  - `xxx.html`: view of the module
  - `xxx` follows lowerCamerCase styling. For example - `httpRequests_service.js`

**Modules:**

```
#!javascript
(function () { //All must be encapsulated in an IIFE
    angular.module('Home', []) // Declaring of 'Home' module with capital letter
        .config(function ($stateProvider) {
            $stateProvider
                .state('home', { // state name is lower case
                    url: '/',
                    views: {
                        'main': {
                            templateUrl: 'home/home.html',
                            controller: 'homeController as vm',
                            controllerAs: 'vm' //Always use 'controller As' syntax
                        }
                    }
                });
        })
})();
```

**Controllers:**

```
#!javascript
(function() {
    angular.module('Home') // Using 'Home' module
        .controller('homeController', homeController); //Naming of controller is with camel casing

	    homeController.$inject = ['homeService']; // This is to inject any dependency. In this case is the 'homeService' dependency

	    function homeController(homeService) { // This is where homeController function is defined with the parameter as all dependency used
	        var vm = this;
	        vm.testMethod = testMethod; // This is a method accessible from 'home' view

	        /* ======================================== Var ==================================================== */
	        vm.things = []; //Assume all vm is accessible from the views
	        // var abc = 0; //Assume this is private to controller

	        /* ======================================== Services =============================================== */
	        var svc = homeService; // svc is used here because homeService is a service from the same module

	        /* ======================================== Public Methods ========================================= */
	        function testMethod() {
	            return 0;
	        }

	        /* ======================================== Private Methods ======================================== */
	        function init() {
	            angular.copy(svc.d, vm.things);
	        }

	        init();
	    }
})();
```

**Services:**

```
#!javascript
(function() {
    angular.module('Home')
        .service('homeService', homeService);

        homeService.$inject = []; // If this service has any dependency
        function homeService() {
            var service = this;
            service.testPublicFunction = testPublicFunction ;

            /* ======================================== Var ==================================================== */
            service.testVal = 1; // Those that start with 'service' is a 'publicly' accessible property (in this case variable)
            var test = 1; // Those with a var is just a locally scoped variable
            /* ======================================== Services =============================================== */

            /* ======================================== Public Methods ========================================= */
            function testPublicFunction () {
                 // Your code here
            }

            /* ======================================== Private Methods ======================================== */
        }
})();
```

### Coding Guidelines

1.  Indentation size is 4 spaces.
2.  Variable naming follows camelCasing style.
3.  Follow a variant of the [One True Brace](http://wiki.c2.com/?OneTrueBraceStyle) style as illustrated below.

    - Brace starts in the same line
    - Else clause begins in a new line

            if (condition) {
                i = 0;
            }
            else {
                i = -1;
            }

4.  Constants are named in all capitals.
5.  Include space after comma in a comma separated list as well as before and after an operator in a statement as shown below. Add space after `:` in a key-value pair definition.

            function moduleService(service1, service2) {
                var cmnSvc = commonService;
                var obj = {
                    'a': 1
                };
            }

6.  CSS properties are to be nested for most custom HTML styling, with the exception of generic CSS class definitions such as _base.css.scss_, _layout.css.scss_, etc.
7.  CSS dimensions are specified in _rem_ or _em_ units, not _px_.
8.  When creating a new JS custom module, variables, services, public methods and private methods are to be grouped individually and in this order in the controller and service files.
9.  Angular module names are to be in singular. Example: `job`, not `jobs`. (This might be changed later, but this is the standard for now)
10. State routes are to follow REST style. Example: `jobs/1/unassign`

---
