/**
 * @ngdoc service
 * @name auditLogService
 * @module settings
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `auditLogService` module
 */
(function() {
  "use strict";

  angular.module("settings").service("auditLogService", auditLogService);

  auditLogService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name auditLogService#auditLogService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the audit log page functionality
   */
  function auditLogService(httpRequestService, commonService) {
    var service = this;
    service.getCompanyUsers = getCompanyUsers;
    service.searchAuditLog = searchAuditLog;
    service.getAuditLogDetails = getAuditLogDetails;

    /* ======================================== Var ==================================================== */
    var userList;
    service.userInputAndResult = {};
    service.log = {};

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name auditLogService#getCompanyUsers
     *
     * @description
     * Invokes `http` function to make `GET /users` API call to fetch all users id and names for current company
     *
     * @returns {promise} Promise object containing the resolved and processed success response or rejected error object
     */
    function getCompanyUsers() {
      var deferred = cmnSvc.$q.defer();
      if (cmnSvc.isObjPresent(userList)) {
        deferred.resolve(userList);
      } else {
        httpSvc.http("get_users", undefined, undefined, true).then(
          function(rs) {
            deferred.resolve(processUserResp(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      }
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name auditLogService#searchAuditLog
     *
     * @param {Object} fetchAuditObj Contains search criteria for audit log
     *
     * @description
     * Invokes `http` function to make `GET /audit_logs` API call to fetch audit logs based on search criteria
     *
     * @returns {promise} Promise object containing the resolved and processed success response or rejected error object
     */
    function searchAuditLog(fetchAuditObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_audit_logs", undefined, fetchAuditObj, true).then(
        function(rs) {
          deferred.resolve(processAuditLogsResp(rs.data));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name auditLogService#getAuditLogDetails
     *
     * @param {Object} auditLogObj Contains audit log details e.g - id
     *
     * @description
     * Invokes `http` function to make `GET /audit_logs/:id` API call to fetch audit log details for the passed id
     *
     * @returns {promise} Promise object containing the resolved and processed success response or rejected error object
     */
    function getAuditLogDetails(auditLogObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("get_audit_logs", undefined, undefined, true, auditLogObj.id)
        .then(
          function(rs) {
            deferred.resolve(processAuditLogDetailsResp(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name auditLogService#processAuditLogsResp
     *
     * @param {Object} resp Response object returned by `GET /audit_logs` API call containing all audit logs
     *
     * @description
     * Process the audit list returned by server to populate the corresponding front-end object
     *
     * @returns {Array} Array containing the processed audit log objects
     */
    function processAuditLogsResp(resp) {
      var processedAuditLogs = [];

      for (var i = 0, len = resp.length; i < len; i++) {
        var log = resp[i];
        processedAuditLogs.push({
          recordId: log.id,
          tableName: log.item_type,
          createdDateTime: cmnSvc.getEpochTimeInMs(log.created_at),
          createdBy: log.updated_by_name || "",
          createdById: log.updated_by_id,
          eventType: log.event
        });
      }

      return processedAuditLogs;
    }

    /**
     * @private
     * @ngdoc method
     * @name auditLogService#processUserResp
     *
     * @param {Object} resp Response object returned by `GET /users` API call containing all users
     *
     * @description
     * Process the user list returned by server to populate the corresponding front-end object
     *
     * @returns {Array} Array containing the processed audit log objects
     */
    function processUserResp(resp) {
      var processedUsers = [
        {
          id: "System",
          name: "System"
        }
      ];

      resp.forEach(function(elem) {
        processedUsers.push({
          id: elem.id,
          name: elem.name
        });
      });

      userList = processedUsers;

      return processedUsers;
    }

    /**
     * @private
     * @ngdoc method
     * @name auditLogService#processAuditLogDetailsResp
     *
     * @param {Object} resp Response object returned by `GET /audit_logs/:id` API call containing audit log details
     *
     * @description
     * Process the audit log info returned by server to populate the corresponding front-end object
     *
     * @returns {Object} Object containing the processed audit log object
     */
    function processAuditLogDetailsResp(resp) {
      var processChangeSetDetails = function(changeObj) {
        for (var changeKey in changeObj) {
          var changeArray = changeObj[changeKey];
          changeArray.forEach(function(elem, index) {
            if (
              cmnSvc.isObjPresent(elem) &&
              !isNaN(elem) &&
              cmnSvc.isValidEpoch(elem)
            ) {
              var formattedDate = moment.unix(elem).format("YYYY-MM-DD HH:mm");
              changeArray.splice(index, 1);
              changeArray.splice(index, 0, formattedDate);
            }
          });
        }

        return changeObj;
      };

      return {
        recordId: resp.id,
        itemId: resp.item_id,
        tableName: resp.item_type,
        createdDateTime: cmnSvc.getEpochTimeInMs(resp.created_at),
        createdBy: resp.updated_by_name,
        createdById: resp.updated_by_id,
        eventType: resp.event,
        changes: processChangeSetDetails(resp.changeset)
      };
    }
  }
})();
