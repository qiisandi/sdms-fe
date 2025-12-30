(function() {
  "use strict";

  angular.module("pair").service("pairService", pairService);

  pairService.$inject = ["rootService", "httpRequestService", "commonService"];

  function pairService(rootService, httpRequestService, commonService) {
    var service = this;
    service.getPairByIdSvc = getPairByIdSvc;
    service.createPairSvc = createPairSvc;
    service.updatePairSvc = updatePairSvc;
    service.deletePairSvc = deletePairSvc;
    service.checkPairConflictSvc = checkPairConflictSvc;
    service.addNoteSvc = addNoteSvc;
    service.updateNoteSvc = updateNoteSvc;
    service.deleteNoteSvc = deleteNoteSvc;

    /* ======================================== Var ==================================================== */
    service.pair = {
      // This will hold all the pair detail information opened in the tabs (those that are being edit / seeing the details)
    };
    var newJobObj = {};

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;
    var rootSvc = rootService;

    /* ======================================== Public Methods ========================================= */
    function getPairByIdSvc(pairId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("get_this_pair", undefined, undefined, true, pairId).then(
        function(rs) {
          processPairDetails(rs, pairId);
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );

      return deferred.promise;
    }

    function createPairSvc(pairObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("create_pair", undefined, pairObj, true).then(
        function(rs) {
          deferred.resolve(rs.data);
        },
        function(err) {
          deferred.reject(err);
        }
      );

      return deferred.promise;
    }

    /**
     * @private
     * @ngdoc method
     * @name pairService#deletePair
     *
     * @param {number} pairId Id of the pair to be removed
     *
     * @description
     * Deletes the pair on the basis of pair id from the list of pairs
     */
    function deletePairSvc(pairId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("delete_pair", undefined, undefined, true, pairId).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );

      return deferred.promise;
    }

    function updatePairSvc(pairObj, pairId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("update_pair", undefined, pairObj, true, pairId).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );

      return deferred.promise;
    }

    function checkPairConflictSvc(pairObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("check_pair_conflict", undefined, pairObj, true).then(
        function(rs) {
          deferred.resolve(processConflictingPairsDetails(rs));
        },
        function(err) {
          deferred.reject(err);
        }
      );

      return deferred.promise;
    }

    function addNoteSvc(noteObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("add_note", undefined, noteObj, true).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    function updateNoteSvc(noteObj, noteId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("update_note", undefined, noteObj, true, noteId).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    function deleteNoteSvc(noteId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("delete_note", undefined, undefined, true, noteId).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /* ======================================== Private Methods ======================================== */
    function processPairDetails(pairDetailsRespObj, pairId) {
      var mev = {},
        fieldOperator = {},
        eht = {},
        notes = { notesList: [] },
        jobs = [];
      if (cmnSvc.isObjPresent(pairDetailsRespObj.data.mev)) {
        mev = {
          id: pairDetailsRespObj.data.mev.id,
          name: pairDetailsRespObj.data.mev.name,
          zone: pairDetailsRespObj.data.mev.zone || {}
        };
      }
      if (cmnSvc.isObjPresent(pairDetailsRespObj.data.field_operator)) {
        fieldOperator = {
          id: pairDetailsRespObj.data.field_operator.id,
          name: pairDetailsRespObj.data.field_operator.name
        };
      }
      if (cmnSvc.isObjPresent(pairDetailsRespObj.data.eht)) {
        eht = {
          id: pairDetailsRespObj.data.eht.id,
          name: pairDetailsRespObj.data.eht.name
        };
      }
      if (cmnSvc.isObjPresent(pairDetailsRespObj.data.notes)) {
        pairDetailsRespObj.data.notes.forEach(function(note, index) {
          notes.notesList.push({
            id: note.id,
            message: note.message,
            createdBy: note.created_by,
            createdAt: !!note.created_at
              ? cmnSvc.getEpochTimeInMs(note.created_at)
              : ""
          });
        });
      }
      service.pair[pairId] = {
        id: pairId,
        mev: mev,
        fieldOperator: fieldOperator,
        eht: eht,
        status: pairDetailsRespObj.data.status,
        statusString:
          pairDetailsRespObj.data.status == 1
            ? "ASSETS.MISC.OK_STATUS"
            : pairDetailsRespObj.data.status == 3
            ? "ASSETS.MISC.NOK_STATUS"
            : "ASSETS.MISC.UNAVAILABLE_STATUS",
        imageUrl: pairDetailsRespObj.data.image_url,
        notes: notes,
        jobs: jobs,
        startDate: cmnSvc.getEpochTimeInMs(pairDetailsRespObj.data.start_date),
        endDate: cmnSvc.getEpochTimeInMs(pairDetailsRespObj.data.end_date),
        createdAt: cmnSvc.getEpochTimeInMs(pairDetailsRespObj.data.created_at)
      };
    }

    function processConflictingPairsDetails(conflictingPairsRespObj) {
      var conflictingPairsObj = [],
        mev = {},
        fieldOperator = {},
        eht = {};
      if (
        cmnSvc.isObjPresent(conflictingPairsRespObj.data) &&
        cmnSvc.getObjType(conflictingPairsRespObj.data) == "array"
      ) {
        for (
          var i = 0, length = conflictingPairsRespObj.data.length;
          i < length;
          i++
        ) {
          if (cmnSvc.isObjPresent(conflictingPairsRespObj.data[i].mev)) {
            mev = {
              id: conflictingPairsRespObj.data[i].mev.id,
              name: conflictingPairsRespObj.data[i].mev.name
            };
          }
          if (
            cmnSvc.isObjPresent(conflictingPairsRespObj.data[i].field_operator)
          ) {
            fieldOperator = {
              id: conflictingPairsRespObj.data[i].field_operator.id,
              name: conflictingPairsRespObj.data[i].field_operator.name
            };
          }
          if (cmnSvc.isObjPresent(conflictingPairsRespObj.data[i].eht)) {
            eht = {
              id: conflictingPairsRespObj.data[i].eht.id,
              name: conflictingPairsRespObj.data[i].eht.name
            };
          }
          conflictingPairsObj[i] = {
            id: conflictingPairsRespObj.data[i].id,
            status: conflictingPairsRespObj.data[i].status,
            mev: mev,
            fieldOperator: fieldOperator,
            eht: eht,
            startDate: conflictingPairsRespObj.data[i].start_date,
            endDate: conflictingPairsRespObj.data[i].end_date
          };
        }
      }

      return conflictingPairsObj;
    }
  }
})();
