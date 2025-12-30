(function() {
  "use strict";

  angular.module("core").service("tagsService", tagsService);

  tagsService.$inject = [
    "httpRequestService",
    "sessionService",
    "commonService"
  ];

  function tagsService(httpRequestService, sessionService, commonService) {
    var service = this;
    service.getAllTags = getAllTags;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var sessionSvc = sessionService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */

    function getAllTags(toWait) {
      if (toWait === true) {
        var deferred = cmnSvc.$q.defer();

        httpSvc.http("get_tags", undefined, undefined, true).then(
          function(rs) {
            deferred.resolve(rs.data);
          },
          function(err) {
            deferred.reject(err);
          }
        );

        return deferred.promise;
      } else {
        httpSvc.http("get_tags", undefined, undefined, true).then(
          function(rs) {
            for (var key in rs.data) {
              if (rs.data.hasOwnProperty(key)) {
                sessionSvc.tags[key] = rs.data[key];
              }
            }
          },
          function(err) {}
        );
      }
    }

    /* ======================================== Private Methods ======================================== */
    function init() {}

    init();
  }
})();
