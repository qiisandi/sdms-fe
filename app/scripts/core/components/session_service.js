(function () {
  "use strict";

  angular.module("core").service("sessionService", sessionService);

  sessionService.$inject = [
    "$cookies",
    "$timeout",
    "$state",
    "$window",
    "$http",
    "commonService",
    "translationHelper",
    "$translate"
  ];

  function sessionService(
    $cookies,
    $timeout,
    $state,
    $window,
    $http,
    commonService,
    translationHelper,
    $translate
  ) {
    var service = this;
    service.getLeftMenuItems = getLeftMenuItems;
    service.getStateObj = getStateObj;
    service.isUserLoggedIn = isUserLoggedIn;
    service.authenticateSession = authenticateSession;
    service.storeSession = storeSession;
    service.loadSession = loadSession;
    service.getTagObjs = getTagObjs;
    service.redirectToSsoLogin = redirectToSsoLogin;
    service.redirectToSsoLogout = redirectToSsoLogout;
    service.redirectToExternalSsoLogin = redirectToExternalSsoLogin;

    /* ======================================== Var ==================================================== */
    var stateObj = {
      leftMenuItems: [],
      leftSideMenuStates: {},
      toOpenTab: {}
    };
    service.tags = {
      1: [], // 1 = MEV
      2: [] // 2 = EHT
    };
    service.allStates = {};
    service.userData = {
      loginId: "",
      sessionExpireTime: 0,
      companyId: "",
      companyAcronym: "",
      username: "",
      name: "",
      handphoneNumber: "",
      role: "",
      roles: {},
      permissions: {}
    };
    service.http = {
      apiBaseUrl: SDMS.apiBaseUrl + "/api/v1/",
      apiObj: {
        get_sso_redirection_url: {
          verb: "GET",
          url: "sso_redirection_url"
        },
        get_session_info: {
          verb: "GET",
          url: "session_info"
        }
      }
    };

    var currentLangObj = translationHelper.getTranslationType($translate.use());

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;

    /* ======================================== Public Methods ========================================= */
    function loadSession() {
      service.userData.accessToken = localStorage.getItem("accessToken");
      service.userData.companyAcronym = localStorage.getItem("companyAcronym");
      service.userData.companyId = localStorage.getItem("companyId");
      service.userData.handphoneNumber = localStorage.getItem(
        "handphoneNumber"
      );
      service.userData.loginId = localStorage.getItem("loginId");
      service.userData.name = localStorage.getItem("name");
      service.userData.role = localStorage.getItem("role");
      service.userData.roleId = localStorage.getItem("roleId");
      service.userData.roles = localStorage.getItem("roles");
      service.userData.sessionExpireTime = localStorage.getItem(
        "sessionExpireTime"
      );
      service.userData.username = localStorage.getItem("username");
      service.userData.permissions =
        JSON.parse(localStorage.getItem("permission_config")) || {};
    }

    function storeSession() {
      localStorage.setItem("accessToken", service.userData.accessToken);
      localStorage.setItem("companyAcronym", service.userData.companyAcronym);
      localStorage.setItem("companyId", service.userData.companyId);
      localStorage.setItem("handphoneNumber", service.userData.handphoneNumber);
      localStorage.setItem("loginId", service.userData.loginId);
      localStorage.setItem("name", service.userData.name);
      localStorage.setItem("role", service.userData.role);
      localStorage.setItem("roleId", service.userData.roleId);
      localStorage.setItem("roles", service.userData.roles);
      localStorage.setItem(
        "sessionExpireTime",
        service.userData.sessionExpireTime
      );
      localStorage.setItem("username", service.userData.username);
    }

    function isUserLoggedIn() {
      if (
        cmnSvc.isObjPresent(service.userData.loginId) &&
        cmnSvc.isObjPresent($cookies.get("sdms.loginId")) &&
        angular.equals(
          service.userData.loginId,
          $cookies.get("sdms.loginId")
        ) &&
        Date.now() / 1000 <= service.userData.sessionExpireTime
      ) {
        return true;
      } else {
        return false;
      }
    }

    function getLeftMenuItems() {
      return stateObj.leftMenuItems;
    }

    function getStateObj() {
      return stateObj;
    }

    function getTagObjs() {
      return service.tags;
    }

    /* ======================================== Private Methods ======================================== */
    function authenticateSession() {
      var deferred = cmnSvc.$q.defer();

      // For localhost, auto login
      // if (true) {
      if (SDMS.apiBaseUrl.indexOf("localhost") > -1) {
        $cookies.put(
          "sdms.loginId",
          "dispatcher" + Math.floor(1000 + Math.random() * 9000) + "-hdb-admin"
        ); // Replace second param with appropriate usename
      }

      if (cmnSvc.isObjPresent($cookies.get("sdms.loginId"))) {
        localStorage.setItem("loginId", $cookies.get("sdms.loginId").split(';')[0]);
        localStorage.setItem(
          "sessionExpireTime",
          parseInt(Date.now() / 1000) + 28800
        );

        // Load login-related session variables
        service.userData.loginId = localStorage.getItem("loginId");
        service.userData.sessionExpireTime = localStorage.getItem(
          "sessionExpireTime"
        );

        // Make call to users API
        var getSessionInfoSvcDataObj = {
          login_id: localStorage.getItem("loginId")
        };
        getSessionInfoSvc(getSessionInfoSvcDataObj).then(
          function (rs) {
            service.storeSession();
            service.loadSession();
            deferred.resolve();
          },
          function (err) {            
            // This modal will activate when server returns any 500 error while login
            // So that user can't stuck on login page.
            if (err && err.status == 500) {
              var dataObj = {
                msgList: [currentLangObj.MISC.GENERIC_ERROR_MESSAGE],
                okBtn: function() {
                  localStorage.clear();
                  redirectToSsoLogin();
                }
              };
              var errorModal = cmnSvc.openModal("error", undefined, dataObj);
              errorModal.activate();
            }
          }
        );

        return deferred.promise;
      } else {
        localStorage.clear();
        redirectToSsoLogin();
      }
    }

    function getSessionInfoSvc(getSessionInfoSvcDataObj) {
      var deferred = cmnSvc.$q.defer();

      http("get_session_info", getSessionInfoSvcDataObj).then(
        function (rs) {
          deferred.resolve(processSessionDetails(rs.data));
        },
        function (err) {
          deferred.reject(err);
        }
      );

      return deferred.promise;
    }

    function processSessionDetails(sessionDetailsObj) {
      var roles = [];
      if (cmnSvc.isObjPresent(sessionDetailsObj)) {
        service.userData.loginId = localStorage.getItem("loginId");
        service.userData.sessionExpireTime = localStorage.getItem(
          "sessionExpireTime"
        );
        service.userData.role = sessionDetailsObj.role_name;
        service.userData.roleId = sessionDetailsObj.role_id;

        if (cmnSvc.isObjPresent(sessionDetailsObj.company)) {
          service.userData.companyId = sessionDetailsObj.company.id;
          service.userData.companyAcronym = sessionDetailsObj.company.acronym;

          if (cmnSvc.isObjPresent(sessionDetailsObj.principal)) {
            service.userData.username = sessionDetailsObj.principal.userId;
            service.userData.name = sessionDetailsObj.principal.name;
            service.userData.handphoneNumber =
              sessionDetailsObj.principal.handphoneNum;
          }

          if (
            cmnSvc.isObjPresent(sessionDetailsObj.authorities) &&
            sessionDetailsObj.authorities.length > 0
          ) {
            for (
              var i = 0, length = sessionDetailsObj.authorities.length; i < length; i++
            ) {
              if (
                cmnSvc.isObjPresent(sessionDetailsObj.authorities[i].authority)
              ) {
                roles.push(sessionDetailsObj.authorities[i].authority);
              }
            }
            service.userData.roles = roles;
          }

          if (cmnSvc.isObjPresent(sessionDetailsObj.access_token)) {
            service.userData.accessToken = sessionDetailsObj.access_token;
          }
        }

        if (cmnSvc.isObjPresent(sessionDetailsObj.permissions)) {
          sessionDetailsObj.permissions.forEach(function (elem) {
            elem.permissions.forEach(function (permissionElem) {
              service.userData.permissions[
                permissionElem.label.replace(/ /g, "_").toLowerCase()
                ] = permissionElem.enabled;
            });
          });
          localStorage.setItem(
            "permission_config",
            JSON.stringify(service.userData.permissions)
          );
        }

      }
    }

    function redirectToSsoLogin() {
      var ssoLoginRedirectionDataObj = {
        event_type: "login"
      };
      getSsoRedirectionUrl(ssoLoginRedirectionDataObj).then(
        function (rs) {
          var ssoRedirectionObj = rs;
          if (
            cmnSvc.isObjPresent(ssoRedirectionObj) &&
            cmnSvc.isObjPresent(ssoRedirectionObj.url)
          ) {
            $window.open(ssoRedirectionObj.url, "_self");
          }
        },
        function (err) {}
      );
    }

    function redirectToSsoLogout() {
      var deferred = cmnSvc.$q.defer();

      var ssoLogoutRedirectionDataObj = {
        event_type: "logout"
      };
      getSsoRedirectionUrl(ssoLogoutRedirectionDataObj).then(
        function (rs) {
          deferred.resolve(rs);
        },
        function (err) {
          deferred.reject(err);
        }
      );

      return deferred.promise;
    }

    function getSsoRedirectionUrl(ssoRedirectionDataObj) {
      var deferred = cmnSvc.$q.defer();

      http("get_sso_redirection_url", ssoRedirectionDataObj).then(
        function (rs) {
          deferred.resolve(processSsoRedirectionUrl(rs.data));
        },
        function (err) {
          deferred.reject(err);
        }
      );

      return deferred.promise;
    }

    function processSsoRedirectionUrl(ssoRedirectionUrlDataObj) {
      if (
        cmnSvc.isObjPresent(ssoRedirectionUrlDataObj) &&
        cmnSvc.isObjPresent(ssoRedirectionUrlDataObj.url)
      ) {
        return {
          url: ssoRedirectionUrlDataObj.url
        };
      } else {
        return null;
      }
    }

    /** @function
     * @name redirectToExternalSsoLogin
     * Redirect to sso login url.
    **/  
    function redirectToExternalSsoLogin() {
      // Check for the presence of the sso redirection url
      if (cmnSvc.isObjPresent(SDMS.ssoRedirectUrl)) {
        // Redirect to the sso url
        window.location.href = SDMS.ssoRedirectUrl;
      }
    }

    /** @function
     * @name processAlertsNotifications
     * Process the notifications object to prepare alert Notification
     * @param {String[]} apiObjKey - The API name which will be called.
     * @param {Object[]} dataObj - The API body which will be sent with the API
     * @param {Object[]} Return user details object
    **/    
    function http(apiObjKey, dataObj) {
      var deferred = cmnSvc.$q.defer();
      dataObj["unique_ts"] = new Date().getTime();
      $http({
        method: service.http.apiObj[apiObjKey].verb,
        url: service.http.apiBaseUrl + service.http.apiObj[apiObjKey].url,
        headers: undefined,
        params: {
          encoded_query: btoa(cmnSvc.convertToQueryParam(dataObj))
        }
      }).then(
        function (rs) {
          if (rs.status == 200 || rs.status == 201) {
            deferred.resolve(rs.data);
          } else {
            deferred.reject(rs.data);
          }
        },
        function (err) {
          if (err.status == 401) {
            $timeout(function () {
              $cookies.remove("sdms.loginId");
              localStorage.clear();
              redirectToSsoLogin();
            }, 1000);
          } else if (err.status == 400) {
            var errorModalDataObj = {
              msgList: ["400 Bad Request - Malformed Syntax", err.data.message],
              okBtn: function () {}
            };
            var errorModal = cmnSvc.openModal("error", undefined, dataObj);
            errorModal.activate();
          } else if (err.status == 422) {
            var errorModalDataObj = {
              msgList: ["422 Unprocessable Entity", err.data.message],
              okBtn: function () {}
            };
            var errorModal = cmnSvc.openModal("error", undefined, dataObj);
            errorModal.activate();
          } else if (err.status == -1 || err.status == 500) {
            // In local getting the status as -1, for that checking with both -1 & 500
            // This modal will activate when server returns any 500 error while login
            // So that user can't stuck on login page.             
            var errorMessage;
            var htmlMessage;
            var okBtnFunction;
            if (cmnSvc.isObjPresent(err.data)) {
              // Create HTML Parser to parse the error data. and convert it to HTML from String
              var parser = new DOMParser();
              var html = parser.parseFromString(err.data, 'text/html');

              // Grab the html text from document identifier id
              if (cmnSvc.isObjPresent(html.getElementById("info"))) {
                htmlMessage = html.getElementById("info").textContent.trim();
              }
              
              // If the error contains any SQL related errors, put the error message as db connection error
              if (cmnSvc.isObjPresent(htmlMessage) && htmlMessage.includes("java.sql.SQLException")) {
                errorMessage = currentLangObj.MISC.DB_CONNECTION_ERROR_MESSAGE;
                okBtnFunction = function () {
                  localStorage.clear();
                  redirectToExternalSsoLogin();
                }
              } else {
                errorMessage = currentLangObj.MISC.GENERIC_ERROR_MESSAGE;
                okBtnFunction = function () {
                  localStorage.clear();
                  redirectToSsoLogin();
                }
              }
            }
                        
            var dataObj = {
              msgList: [errorMessage],
              okBtn: okBtnFunction,
            };
            
            var errorModal = cmnSvc.openModal("error", undefined, dataObj);
            errorModal.activate();
          }
          deferred.reject(err.data);
        }
      );

      return deferred.promise;
    }

    function getStates() {
      var list = $state.get();

      for (var x in list) {
        if (
          list[x].name.split(".").length === 2 &&
          !(list[x].weight === undefined || list[x].weight === null)
        ) {
          if (list[x].label == $state.current.label) {
            list[x].isActive = true;
          }
          stateObj.leftMenuItems.push(list[x]);
          stateObj.leftSideMenuStates[list[x].name] = list[x];
        } else {
          if (list[x].isTab) {
            stateObj.toOpenTab[list[x].name] = list[x];
          }
        }

        if (!(
            list[x].role === undefined ||
            list[x].role === null ||
            list[x].role === ""
          )) {
          service.allStates[list[x].name] = list[x].role;
        }
      }
    }

    function init() {
      getStates();
      loadSession();
    }

    init();
  }
})();
