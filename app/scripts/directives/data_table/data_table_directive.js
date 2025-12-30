/**
 * @ngdoc directive
 * @name tsDataTable
 * @module directives
 *
 * @requires $rootScope
 * @requires $timeout
 * @requires ModalFactory
 * @requires commonService
 * @requires assetService
 * @requires specialEventService
 * @requires pairService
 * @requires tsDataTableDirectiveService
 * @requires $translate
 * @requires translationHelper
 * @requires $filter
 *
 * @restrict E
 * @scope
 * @param {Object} data Containing the details of the active view where the data-table is to be shown
 * @param {Function} refresh Containing the function reference of refresh to refresh the data set
 * @param {Function} loadMore Containing the function reference of load more for pagination purpose
 *
 * @description
 * Directive definition for tsDataTable.
 * Supports listing of records with attribute details and functionalities like search and sort.
 * The directive has to be configured with these pre-determined values corresponding to the page where the data-table is to be shown.
 **/

(function() {
  "use strict";

  angular.module("directives").directive("tsDataTable", tsDataTable);

  tsDataTable.$inject = [
    "$rootScope",
    "$timeout",
    "ModalFactory",
    "commonService",
    "assetService",
    "specialEventService",
    "pairService",
    "tsDataTableDirectiveService",
    "$translate",
    "translationHelper",
    "$filter"
  ];

  /**
   * @ngdoc method
   * @name tsDataTable#tsDataTable
   *
   * @param {Object} $rootScope Object containing the application's root scope.
   * @param {service} $timeout AngularJS's wrapper for window.setTimeout
   * @param {Service} ModalFactory Service from Foundation-for-Apps that provides modal functionalities
   * @param {service} commonService Contains common utility service functions.
   * @param {service} assetService Contains service functions that faciliate API interactions for 'root.asset' state
   * @param {service} specialEventService Contains service functions that faciliate API interactions for special-event-related states
   * @param {service} pairService Contains service functions that faciliate API interactions for pair-related states
   * @param {service} tsDataTableDirectiveService Contains service functions that facilitate API interactions for tsDataTable directive
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} $filter Built in service by Angular to provide filtering capability
   *
   * @description
   * Defines the element directive `tsDataTable` to support listing of records with attribute details and functionalities like search and sort
   *
   * @returns {Object} Object containing the directive definition for tsDataTable
   */
  function tsDataTable(
    $rootScope,
    $timeout,
    ModalFactory,
    commonService,
    assetService,
    specialEventService,
    pairService,
    tsDataTableDirectiveService,
    $translate,
    translationHelper,
    $filter
  ) {
    return {
      restrict: "E",
      scope: {
        data: "=",
        refresh: "&?",
        loadMore: "&?",
        callBackObj: "&?",
        removeUnhandledReq: "&?",
        resetScroll: "&?"
      },
      templateUrl: "views/directives/data_table/data_table.directive.html",
      link: function(scope) {
        scope.newXXX = newXXX;
        scope.sortRecordsByCol = sortRecordsByCol;
        scope.customOrderBy = customOrderBy;
        scope.openSearchCol = openSearchCol;
        scope.closeSearchCol = closeSearchCol;
        scope.goToPage = goToPage;
        scope.editResource = editResource;
        scope.deleteSpecialEvent = deleteSpecialEvent;
        scope.deletePair = deletePair;
        scope.showJobPriority = showJobPriority;
        scope.showJobLocationType = showJobLocationType;
        scope.deleteJob = deleteJob;
        scope.loadMoreData = loadMoreData;
        scope.loadCallbackData = loadCallbackData;
        scope.deleteUnhandledReqJob = deleteUnhandledReqJob;
        scope.resetScrollPosition = resetScrollPosition;

        /* ======================================== Var ==================================================== */
        scope.misc = {
          title: "",
          btnList: [],
          headerList: [],
          jobTypeList: [],
          sortCol: {
            colName: "",
            order: 0
          },
          // Initializing search filter query to empty string instead of empty object
          // ensures that all records will be returned after empty search filter is applied in view
          searchFilterQuery: ""
        };

        var stopWatchingSearchTerms = {};
        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );

        /* ======================================== Services =============================================== */
        var svc = tsDataTableDirectiveService;
        var cmnSvc = commonService;
        var assetSvc = assetService;
        var splEvntSvc = specialEventService;
        var pairSvc = pairService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name tsDataTable#goToPage
         *
         * @requires {string} pageName Name of the page to navigate to
         * @requires {integer} unUsedPageId ID of the page to close ???
         * @requires {integer} unwantedStateDataId ID of state to close ???
         * @requires {integer} wantedStateId Refers to $stateParams data ID, if it exists
         * @requires {boolean} toOpenAsTab Indicates whether the new state is to be opened as a tab or not
         *
         * @description
         * Trigger state change resulting in navigation to new tab/page
         */
        function goToPage(
          pageName,
          unUsedPageId,
          unwantedStateDataId,
          wantedStateId,
          toOpenAsTab
        ) {
          $rootScope.$emit("goToPage", {
            pageName: pageName,
            unUsedPageId: unUsedPageId,
            unwantedStateDataId: unwantedStateDataId,
            wantedStateId: wantedStateId,
            toOpenAsTab: toOpenAsTab
          });
        }
        
        /**
         * @ngdoc method
         * @name tsDataTable#resetScrollPosition
         *
         * @description
         * It take the reference of table and change the scroll position to top.
         */
        function resetScrollPosition() {
            angular.element(document.querySelectorAll(".tableContents"))[1].scrollTop = 0;
        }

        /**
         * @ngdoc method
         * @name tsDataTable#newXXX
         *
         * @requires {Object} obj Object containing the details of the new page/tab/modal to be opened
         *
         * @description
         * Triggers opening of new tab/page/modal to create a new record
         */
        function newXXX(obj) {
          if (cmnSvc.isObjPresent(obj.stateName)) {
            scope.goToPage(
              obj.stateName,
              undefined,
              undefined,
              undefined,
              true
            );
          } else {
            if (cmnSvc.isObjPresent(obj.openAsModal) && obj.openAsModal) {
              obj.openModalFn(obj.modalDataObj);
              if (cmnSvc.isObjPresent(obj.watchFn)) {
                obj.watchFn(obj.modalDataObj);
              }
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsDataTable#sortRecordsByCol
         *
         * @requires {string} colName Name of the column by which data list is to be sorted
         *
         * @descrption
         * Sorts the data list displayed by the directive by the given column name.
         * If the records are currently already sorted by the column, the sorting order is reversed.
         * Otherwise, the records are sorted in ascending order of the column.
         */
        function sortRecordsByCol(colName) {
          if (scope.misc.sortCol.colName == colName)
            scope.misc.sortCol.order = +!scope.misc.sortCol.order;
          else scope.misc.sortCol.order = 0;
          scope.misc.sortCol.colName = colName;
        }

        /*
         * @ngdoc method
         * @name tsDataTable#customOrderBy
         *
         * @requires {Object} obj Element being currently considered in ng-repat for ordering via orderBy
         *
         * @description
         * Computes the expression to sort array by.
         * By default, returns the value of the property/column being sorted by.
         * If the property is an object, returns the corresponding nested object property.
         *
         * returns {String|Number} Object's value for the property being sorted by
         */
        function customOrderBy(obj) {
          if (scope.data.type == "assets") {
            if (scope.data.currentTab == "allPairs") {
              if (scope.misc.sortCol.colName == "mevName") {
                if (cmnSvc.isObjPresent(obj.mev)) {
                  return obj.mev.name;
                }
              } else if (scope.misc.sortCol.colName == "fieldOperatorName") {
                if (cmnSvc.isObjPresent(obj.fieldOperator)) {
                  return obj.fieldOperator.name;
                }
              } else if (scope.misc.sortCol.colName == "ehtName") {
                if (cmnSvc.isObjPresent(obj.eht)) {
                  return obj.eht.name;
                }
              } else if (scope.misc.sortCol.colName == "status") {
                return obj.status;
              } else if (scope.misc.sortCol.colName == "pairZone") {
                if (cmnSvc.isObjPresent(obj.mev.zone)) {
                  return obj.mev.zone.name;
                }
              } else {
                return scope.misc.sortCol.colName;
              }
            } else if (scope.misc.sortCol.colName == "status") {
              return obj.status;
            } else if (scope.misc.sortCol.colName == "mileage") {
              return obj.mileage;
            } else if (scope.misc.sortCol.colName == "baseLocation") {
              if (cmnSvc.isObjPresent(obj.baseLocation)) {
                return obj.baseLocation.name;
              }
            } else if (scope.misc.sortCol.colName == "zone") {
              if (cmnSvc.isObjPresent(obj.zone)) {
                return obj.zone.name;
              }
            }
            // TBD: Yet to implement ordering for date columns
            else {
              return obj[scope.misc.sortCol.colName];
            }
          } else {
            return obj[scope.misc.sortCol.colName];
          }
        }

        /*
         * @ngdoc method
         * @name tsDataTable#openSearchCol
         *
         * @requires {Object} header Object containing the details of the header whose search feature has been triggered
         *
         * @description
         * Sets the column's search attribute to true so that the search input box is shown.
         * Also sets a watcher on the column's search terms to filter by entered search query
         */
        function openSearchCol(header) {
          header.isSearchOpen = true;
          watchSearchTerms(header);
        }

        /**
         * @ngdoc method
         * @name tsDataTable#closeSearchCol
         *
         * @requires {Object} header Object containing the details of the header whose search option should be closed
         *
         * @description
         * If the given column's search input term is empty,
         * - the search attribute is set to false so that the search input box may be closed.
         * - the watcher on the column's search terms is removed
         * Else, the search input box is left to remain open.
         */
        function closeSearchCol(header) {
          if (header.searchTerm == "") {
            header.isSearchOpen = false;
            if (cmnSvc.isObjPresent(stopWatchingSearchTerms[header.attrName])) {
              stopWatchingSearchTerms[header.attrName]();
            }
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#editResource
         *
         * @param {string} resourceName Name of the resource whose edit view is to be shown
         * @param {number} resourceId ID of the resource record whose details are to be updated
         *
         * @description
         * Navigates to the edit view of the given resource's record
         */
        function editResource(resourceName, resourceId) {
          if (resourceName == "specialEvent") {
            scope.goToPage(
              "root.edit_special_event",
              1,
              resourceId,
              resourceId,
              true
            );
          }
        }

        /**
         * @ngdoc method
         * @name tsDataTable#deleteSpecialEvent
         *
         * @param {number} specialEventId Id of the special event to be removed
         *
         * @description
         * Deletes the special event on the basis of specialEventId from the list of special events
         * after receiving positive confirmation.
         */
        function deleteSpecialEvent(specialEventId) {
          var dataObj = {
            msgList: [
              currentLangObj.SPECIAL_EVENTS.DELETION_CONFIRMATION_MESSAGE
            ],
            yesBtn: function() {
              cmnSvc.loadingMode(true);
              splEvntSvc.deleteSpecialEventSvc(specialEventId).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [
                      currentLangObj.SPECIAL_EVENTS.DELETION_SUCCESS_MESSAGE
                    ],
                    okBtn: function() {}
                  };
                  updateListAfterDeletion("id", specialEventId);
                  cmnSvc.openModal("success", undefined, dataObj);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  cmnSvc.processErrorAndShowModal(err);
                }
              );
            }
          };
          cmnSvc.openModal("alert", undefined, dataObj);
        }

        /**
         * @ngdoc method
         * @name tsDataTable#deletePair
         *
         * @param {number} pairId Id of the pair to be removed
         *
         * @description
         * Deletes the pair on the basis of pair id from the list of pairs
         */
        function deletePair(pairId) {
          var dataObj = {
            msgList: [
              currentLangObj.ASSETS.PAIR.DELETION_CONFIRMATION_MESSAGE,
              currentLangObj.ASSETS.PAIR.DELETION_CONFIRMATION_SUB_MESSAGE
            ],
            yesBtn: function() {
              cmnSvc.loadingMode(true);
              pairSvc.deletePairSvc(pairId).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [
                      currentLangObj.ASSETS.PAIR.DELETION_SUCCESS_MESSAGE
                    ],
                    okBtn: function() {
                      scope.refresh();
                    }
                  };
                  updateListAfterDeletion("id", pairId);
                  cmnSvc.openModal("success", undefined, dataObj);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  cmnSvc.processErrorAndShowModal(err);
                }
              );
            }
          };
          cmnSvc.openModal("alert", undefined, dataObj);
        }

        /**
         * @ngdoc method
         * @name tsDataTable#deleteJob
         *
         * @param {Number} jobIndex Index of the job in job's list  which is to be removed
         *
         * @description
         * Removes the specific job from the job list after confirmation
         */
        function deleteJob(jobIndex) {
          var isModalOpen = true;
          var dataObj = {
            msgList: [currentLangObj.JOB_UPLOAD.DELETION_SUCCESS_MESSAGE],
            yesBtn: function() {
              if (isModalOpen) {
                isModalOpen = false;
                var jobArrayIndex = scope.data.list.findIndex(function(elem) {
                  return elem.jobIndex == jobIndex;
                });
                scope.data.list.splice(jobArrayIndex, 1);
              }
            }
          };
          cmnSvc.openModal("alert", undefined, dataObj);
        }

        /**
         * @ngdoc method
         * @name tsDataTable#showJobPriority
         *
         * @param {Object} jobObj Object of the job populated in the front end
         *
         * @description
         * Shows the selected job priority and displays the list of priorities in the dropdown in edit mode.
         *
         * @returns {String} Contains name of the priority or default string
         */
        function showJobPriority(jobObj) {
          var selectedPriority = [];
          if (jobObj.priorityId) {
            selectedPriority = $filter("filter")(scope.data.priorities, {
              id: jobObj.priorityId
            });
          }
          if (!selectedPriority.length) {
            jobObj.priorityId = "";
          }

          return selectedPriority.length ? selectedPriority[0].name : "";
        }

        /**
         * @ngdoc method
         * @name tsDataTable#showJobLocationType
         *
         * @param {Object} jobObj Object of the job populated in the front end
         *
         * @description
         * Shows the selected job location and displays the list of locations in the dropdown in edit mode.
         *
         * @returns {String} contains name of the location or default string
         */
        function showJobLocationType(jobObj) {
          var selectedLocationType = [];
          if (jobObj.locationType) {
            selectedLocationType = $filter("filter")(
              // sort the location types by id in ascending order
              // else it is taking data that partially matched.
              scope.data.locationTypeList.sort((first_ele, second_ele) => (first_ele.id > second_ele.id) ? 1: -1),
              {
                id: jobObj.locationType
              }
            );
          }
          if (!selectedLocationType.length) {
            jobObj.locationType = "";
          }

          return selectedLocationType.length
            ? selectedLocationType[0].name
            : "";
        }

        /**
         * @ngdoc method
         * @name tsDataTable#loadMoreData
         *
         * @description
         * It calls the load more functionality passed via directive initialisation.
         */
        function loadMoreData() {
          if (scope.data.hasLoadMore) {
            scope.loadMore();
          }
        }

        /**
         * @ngdoc method
         * @name tsDataTable#loadCallbackData
         *
         * @param {Number} param1 Contains schedule id for unhandled job requests
         * @param {String} param2 Contains type of unhandled jobs e.g Job Upload or Template
         *
         * @description
         * Calls the call back function passed in the reference with required attributes,
         * to load the job request details.
         */
        function loadCallbackData(param1, param2) {
          if (param2 == "unhandledUploadJobs") {
            scope.callBackObj({
              scheduleId: param1,
              scheduleType: "jobUpload"
            });
          } else if (param2 == "unhandledTemplateJobs") {
            scope.callBackObj({
              scheduleId: param1,
              scheduleType: "jobTemplate"
            });
          }
        }

        /**
         * @ngdoc method
         * @name tsDataTable#deleteUnhandledReqJob
         *
         * @param {Number} reqId Contains schedule id for unhandled job requests
         *
         * @description
         * Calls the call back function passed in the reference with required attributes,
         * to delete the unhandled requests.
         */
        function deleteUnhandledReqJob(reqId) {
          scope.removeUnhandledReq({
            reqId: reqId
          });
        }

        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#updateSearchFilterQuery
         *
         * @param {Object} header Object containing the details of the header whose search term needs to be factored into search query for data list
         *
         * @descrption
         * Updates the search filter query based on the given column's search term
         */
        function updateSearchFilterQuery(header) {
          // Validate that the modified search term is not empty in order to add it to the search query
          if (
            header.searchTerm != "" &&
            header.searchTerm != null &&
            header.searchTerm != undefined
          ) {
            // Update search filter query for nested object properties' search terms
            if (header.attrName == "baseLocation") {
              // If search query is empty, initialize it with an object containing the new search term
              if (scope.misc.searchFilterQuery === "") {
                scope.misc.searchFilterQuery = {
                  baseLocation: {
                    name: header.searchTerm
                  }
                };
              }
              // If search query is not empty, update the query with the new search term,
              // so that existing search terms are also applied
              else {
                scope.misc.searchFilterQuery["baseLocation"] = {
                  name: header.searchTerm
                };
              }
            } else if (header.attrName == "zone") {
              // If search query is empty, initialize it with an object containing the new search term
              if (scope.misc.searchFilterQuery === "") {
                scope.misc.searchFilterQuery = {
                  zone: {
                    name: header.searchTerm
                  }
                };
              }
              // If search query is not empty, update the query with the new search term,
              // so that existing search terms are also applied
              else {
                scope.misc.searchFilterQuery["zone"] = {
                  name: header.searchTerm
                };
              }
            } else if (header.attrName == "pairZone") {
              //For pair view the zone is nested within the mev object
              // If search query is empty, initialize it with an object containing the new search term
              if (scope.misc.searchFilterQuery === "") {
                scope.misc.searchFilterQuery = {
                  mev: {
                    zone: {
                      name: header.searchTerm
                    }
                  }
                };
              }
              // If search query is not empty, update the query with the new search term,
              // so that existing search terms are also applied
              else {
                scope.misc.searchFilterQuery["mev"].zone = {
                  name: header.searchTerm
                };
              }
            } else if (header.attrName == "mevName") {
              if (scope.misc.searchFilterQuery === "") {
                scope.misc.searchFilterQuery = {
                  mev: {
                    name: header.searchTerm
                  }
                };
              } else {
                scope.misc.searchFilterQuery["mev"] = {
                  name: header.searchTerm
                };
              }
            } else if (header.attrName == "fieldOperatorName") {
              if (scope.misc.searchFilterQuery === "") {
                scope.misc.searchFilterQuery = {
                  fieldOperator: {
                    name: header.searchTerm
                  }
                };
              } else {
                scope.misc.searchFilterQuery["fieldOperator"] = {
                  name: header.searchTerm
                };
              }
            } else if (header.attrName == "ehtName") {
              if (scope.misc.searchFilterQuery === "") {
                scope.misc.searchFilterQuery = {
                  eht: {
                    name: header.searchTerm
                  }
                };
              } else {
                scope.misc.searchFilterQuery["eht"] = {
                  name: header.searchTerm
                };
              }
            } else if (header.attrName == "pairNameForFOs") {
              if (scope.misc.searchFilterQuery === "") {
                scope.misc.searchFilterQuery = {
                  fieldOperators: {
                    name: header.searchTerm
                  }
                };
              } else {
                scope.misc.searchFilterQuery["fieldOperators"] = {
                  name: header.searchTerm
                };
              }
            } else if (header.attrName == "pairNameForMEVs") {
              if (scope.misc.searchFilterQuery === "") {
                scope.misc.searchFilterQuery = {
                  mevs: {
                    name: header.searchTerm
                  }
                };
              } else {
                scope.misc.searchFilterQuery["mevs"] = {
                  name: header.searchTerm
                };
              }
            }
            // Update search filter query with value directly for non-object-based properties
            else {
              if (scope.misc.searchFilterQuery === "") {
                scope.misc.searchFilterQuery = {};
                scope.misc.searchFilterQuery[header.attrName] =
                  header.searchTerm;
              } else {
                scope.misc.searchFilterQuery[header.attrName] =
                  header.searchTerm;
              }
            }
          }
          // If the modified search term is empty, check if the existing search filter query contained it and remove it, if found
          else {
            if (scope.misc.searchFilterQuery != "") {
              if (header.attrName == "baseLocation") {
                if (
                  "baseLocation" in scope.misc.searchFilterQuery &&
                  "name" in scope.misc.searchFilterQuery["baseLocation"]
                ) {
                  delete scope.misc.searchFilterQuery["baseLocation"];
                }
              } else if (header.attrName == "zone") {
                if (
                  "zone" in scope.misc.searchFilterQuery &&
                  "name" in scope.misc.searchFilterQuery["zone"]
                ) {
                  delete scope.misc.searchFilterQuery["zone"];
                }
              } else if (header.attrName == "pairZone") {
                if (
                  "mev" in scope.misc.searchFilterQuery &&
                  "zone" in scope.misc.searchFilterQuery["mev"]
                ) {
                  delete scope.misc.searchFilterQuery["mev"];
                }
              } else if (header.attrName == "mevName") {
                if (
                  "mev" in scope.misc.searchFilterQuery &&
                  "name" in scope.misc.searchFilterQuery["mev"]
                ) {
                  delete scope.misc.searchFilterQuery["mev"];
                }
              } else if (header.attrName == "fieldOperatorName") {
                if (
                  "fieldOperator" in scope.misc.searchFilterQuery &&
                  "name" in scope.misc.searchFilterQuery["fieldOperator"]
                ) {
                  delete scope.misc.searchFilterQuery["fieldOperator"];
                }
              } else if (header.attrName == "ehtName") {
                if (
                  "eht" in scope.misc.searchFilterQuery &&
                  "name" in scope.misc.searchFilterQuery["eht"]
                ) {
                  delete scope.misc.searchFilterQuery["eht"];
                }
              } else if (header.attrName == "pairNameForFOs") {
                if (
                  "fieldOperators" in scope.misc.searchFilterQuery &&
                  "name" in scope.misc.searchFilterQuery["fieldOperators"]
                ) {
                  delete scope.misc.searchFilterQuery["fieldOperators"];
                }
              } else if (header.attrName == "pairNameForMEVs") {
                if (
                  "mevs" in scope.misc.searchFilterQuery &&
                  "name" in scope.misc.searchFilterQuery["mevs"]
                ) {
                  delete scope.misc.searchFilterQuery["mevs"];
                }
              } else {
                if (header.attrName in scope.misc.searchFilterQuery) {
                  delete scope.misc.searchFilterQuery[header.attrName];
                }
              }

              // After removing the modified empty search term (if present),
              // check if the filter query is empty and initialize it to empty string, if so.
              // Initializing to empty string instead of empty object ensures that all records will be returned
              // after empty search filter is applied in view
              if (
                scope.misc.searchFilterQuery.constructor === Object &&
                Object.keys(scope.misc.searchFilterQuery).length === 0
              ) {
                scope.misc.searchFilterQuery = "";
              }
            }
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#watchSearchTerms
         *
         * @param {Object} header Object containing the details of the header whose column's search term needs to be watched
         *
         * @description
         * Starts a watcher to listen for changes in the given column's search term and update the search filter query when the watcher is triggered
         */
        function watchSearchTerms(header) {
          stopWatchingSearchTerms[header.attrName] = scope.$watch(
            function(scope) {
              return header.searchTerm;
            },
            function(newValue, oldValue) {
              updateSearchFilterQuery(header);
            }
          );
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#changeAssetsHeaders
         *
         * @description
         * Updates the asset headers based on the currently selected asset
         */
        function changeAssetsHeaders() {
          scope.misc.headerList = [];
          if (scope.data.currentTab == "allMevs") {
            scope.misc.headerList.push({
              hasSearch: false,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.STATUS_LABEL",
              class: "assetStatusLbl",
              attrName: "status"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.NAME_LABEL",
              class: "assetNameLbl",
              attrName: "name"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MEV.PLATE_NUMBER_LABEL",
              class: "assetPlateNumberLbl",
              attrName: "plateNumber"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.BASE_LABEL",
              class: "assetBaseLbl",
              attrName: "baseLocation"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.ZONE_LABEL",
              class: "assetZoneLbl",
              attrName: "zone"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: false,
              lbl: "ASSETS.PAIR.PAIR_LABEL",
              class: "assetPairLbl",
              attrName: "pairNameForFOs"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: false,
              lbl: "ASSETS.EHT.EHT_LABEL",
              class: "assetEhtLbl",
              lblClass: "uppercase",
              attrName: "ehtName"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MEV.MILEAGE_LABEL",
              class: "assetMileageLbl",
              attrName: "mileage"
            });

            scope.misc.sortCol.colName = "name";
            scope.misc.sortCol.order = 0;
          } else if (scope.data.currentTab == "allFieldOperators") {
            scope.misc.headerList.push({
              hasSearch: false,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.STATUS_LABEL",
              class: "assetStatusLbl",
              attrName: "status"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.NAME_LABEL",
              class: "assetNameLbl",
              attrName: "name"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: false,
              lbl: "ASSETS.PAIR.PAIR_LABEL",
              class: "assetPairLbl",
              attrName: "pairNameForMEVs"
            });
            scope.misc.sortCol.colName = "name";
            scope.misc.sortCol.order = 0;
          } else if (scope.data.currentTab == "allEhts") {
            scope.misc.headerList.push({
              hasSearch: false,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.STATUS_LABEL",
              class: "assetStatusLbl",
              attrName: "status"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.NAME_LABEL",
              class: "assetNameLbl",
              attrName: "name"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: false,
              lbl: "ASSETS.MEV.MEV_LABEL",
              class: "assetMevLbl",
              lblClass: "uppercase",
              attrName: "mevName"
            });
            scope.misc.sortCol.colName = "name";
            scope.misc.sortCol.openSearchColder = 0;
          } else if (scope.data.currentTab == "allPairs") {
            scope.misc.headerList.push({
              hasSearch: false,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.STATUS_LABEL",
              class: "assetStatusLbl",
              attrName: "status"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MEV.MEV_LABEL",
              class: "assetMevLbl",
              lblClass: "uppercase",
              attrName: "mevName"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.FIELD_OPERATOR.FIELD_OPERATOR_SHORT_LABEL",
              class: "assetFieldOperatorLbl",
              lblClass: "uppercase",
              attrName: "fieldOperatorName"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.EHT.EHT_LABEL",
              class: "assetEhtLbl",
              lblClass: "uppercase",
              attrName: "ehtName"
            });
            scope.misc.headerList.push({
              hasSearch: true,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.ZONE_LABEL",
              class: "assetZoneLbl",
              attrName: "pairZone"
            });
            scope.misc.headerList.push({
              hasSearch: false,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.START_DATE_LABEL",
              class: "assetStartDateLbl",
              attrName: "startDate"
            });
            scope.misc.headerList.push({
              hasSearch: false,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: true,
              lbl: "ASSETS.MISC.END_DATE_LABEL",
              class: "assetEndDateLbl",
              attrName: "endDate"
            });
            scope.misc.headerList.push({
              hasSearch: false,
              isSearchOpen: false,
              searchTerm: "",
              hasAscendingDescending: false,
              lbl: "COMMON.ACTIONS.ACTIONS",
              class: "assetActionsLbl",
              attrName: ""
            });
            scope.misc.sortCol.colName = "mevName";
            scope.misc.sortCol.order = 0;
          }
          scope.misc.searchFilterQuery = "";
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#setSpecialEventsHeaders
         *
         * @description
         * Defines the column headers for the special events list view
         */
        function setSpecialEventsHeaders() {
          scope.misc.headerList = [];
          scope.misc.headerList.push({
            hasSearch: true,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: true,
            lbl: "SPECIAL_EVENTS.EVENT_ID_LABEL",
            class: "specialEventIdLbl",
            attrName: "id"
          });
          scope.misc.headerList.push({
            hasSearch: true,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: true,
            lbl: "SPECIAL_EVENTS.EVENT_NAME_LABEL",
            class: "specialEventNameLbl",
            attrName: "name"
          });
          scope.misc.headerList.push({
            hasSearch: true,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: true,
            lbl: "SPECIAL_EVENTS.EVENT_TYPE_LABEL",
            class: "specialEventTypeLbl",
            attrName: "eventType"
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "SPECIAL_EVENTS.ACTIVE_PERIOD_LABEL",
            class: "specialEventActivePeriodLbl",
            attrName: "activePeriod"
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "SPECIAL_EVENTS.ACTIVE_PERIOD_TIME_LABEL",
            class: "specialEventActivePeriodLbl",
            attrName: "activePeriodTime"
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "COMMON.ACTIONS.ACTIONS",
            class: "specialEventActionsLbl",
            attrName: ""
          });

          scope.misc.sortCol.colName = "id";
          scope.misc.sortCol.order = 1;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#setEnforcementLocationsHeaders
         *
         * @description
         * Defines the column headers for the enforcement locations list view
         */
        function setEnforcementLocationsHeaders() {
          scope.misc.headerList = [];
          scope.misc.headerList.push({
            hasSearch: true,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: true,
            lbl: "ENFORCEMENT_LOCATIONS.LOCATION_ID_LABEL",
            class: "enforcementLocationIdLbl",
            attrName: "id"
          });
          scope.misc.headerList.push({
            hasSearch: true,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: true,
            lbl: "ENFORCEMENT_LOCATIONS.NAME_LABEL",
            class: "enforcementLocationNameLbl",
            attrName: "name"
          });
          scope.misc.headerList.push({
            hasSearch: true,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: true,
            lbl: "ENFORCEMENT_LOCATIONS.LOCATION_TYPE_LABEL",
            class: "enforcementLocationTypeLbl",
            attrName: "locationType"
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "ENFORCEMENT_LOCATIONS.LATITUDE_LABEL",
            class: "enforcementLocationLatitudeLbl",
            attrName: "latitude"
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "ENFORCEMENT_LOCATIONS.LONGITUDE_LABEL",
            class: "enforcementLocationLongitudeLbl",
            attrName: "longitude"
          });

          scope.misc.sortCol.colName = "name";
          scope.misc.sortCol.order = 0;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#dateRangeValidation
         *
         * @description
         * It checks if the start and end date selected are in valid range or not by checking
         * if the start date is before end date or not and also it checks if the dates are in past or not
         *
         * @returns {boolean} Contains if the date are within range or not
         */
        function dateRangeValidation(pairDateDetails) {
          var dateObj = {},
            today,
            isDateRangeValid,
            isStartDateInPast,
            isEndDateInPast;

          dateObj.startDate = moment(pairDateDetails.startDate).format(
            "YYYY-MM-DD"
          );
          dateObj.endDate = moment(pairDateDetails.endDate).format(
            "YYYY-MM-DD"
          );
          today = moment().format("YYYY-MM-DD");

          isStartDateInPast = moment(dateObj.startDate).isSameOrAfter(
            today,
            "day"
          );
          isEndDateInPast = moment(dateObj.endDate).isSameOrAfter(today, "day");
          isDateRangeValid = moment(dateObj.endDate).isSameOrAfter(
            dateObj.startDate,
            "day"
          );

          return isStartDateInPast && isEndDateInPast && isDateRangeValid;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#checkPastDateSelection
         *
         * @description
         * It checks if the dates are in past or not w.r.t current date
         *
         * @returns {boolean} Contains if the date is in past or not
         */
        function checkPastDateSelection(date) {
          var today = moment().format("YYYY-MM-DD");
          var date = moment(date).format("YYYY-MM-DD");

          return moment(date).isSameOrAfter(today, "day");
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#updateListAfterDeletion
         *
         * @param {Object} attrName Name of the attribute whose value is to be matched against `recordId` parameter
         * @param {Object} recordId Value of the unique identifier attribute to be used for identifying element to be deleted from the list
         *
         * @description
         * Updates data-table list of records after deleteion of any record within the list
         */
        function updateListAfterDeletion(attrName, recordId) {
          for (var i = 0, length = scope.data.list.length; i < length; i++) {
            if (scope.data.list[i][attrName] == recordId) {
              scope.data.list.splice(i, 1);
              return;
            }
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#setUploadJobListHeaders
         *
         * @description
         * Defines the column headers for the upload jobs list view
         */
        function setUploadJobListHeaders() {
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.NAME_LABEL",
            class: "jobListNameLbl",
            attrName: "name",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.LOCATION_TYPE_LABEL",
            lblClass: "asterix",
            class: "jobListLocationTypeLbl",
            attrName: "locationType",
            isRequred: true,
            hasHelperText: true,
            helperText: "JOB_UPLOAD.LOCATION_TYPE_HEADER_HOVER_MSG"
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.LOCATION_CODE_LABEL",
            lblClass: "asterix",
            class: "jobListLocationCodeLbl",
            attrName: "locationCode",
            isRequred: true,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.LAT_LABEL",
            lblClass: "asterix",
            class: "jobListLocationLatitudeLbl",
            attrName: "latitude",
            isRequred: true,
            hasHelperText: true,
            helperText: "JOB_UPLOAD.LATITUDE_HEADER_HOVER_MSG"
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.LON_LABEL",
            lblClass: "asterix",
            class: "jobListLocationLongitudeLbl",
            attrName: "longitude",
            isRequred: true,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.ENFORCEMENT_DATE_LABEL",
            lblClass: "asterix",
            class: "jobListEnforcementDateLbl",
            attrName: "enforcementDate",
            isRequred: true,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_1_LABEL",
            class: "jobListActiveTimeSlot1",
            attrName: "",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_2_LABEL",
            class: "jobListActiveTimeSlot2",
            attrName: "",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_3_LABEL",
            class: "jobListActiveTimeSlot3",
            attrName: "",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.DURATION_LABEL",
            lblClass: "asterix",
            class: "jobListDurationLbl",
            attrName: "duration",
            isRequred: true,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.PRIORITY_LABEL",
            lblClass: "asterix",
            class: "jobListPriorityLbl",
            attrName: "priority",
            isRequred: true,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "COMMON.ACTIONS.ACTIONS",
            class: "jobListActionsLbl",
            attrName: ""
          });
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#setUploadJobTemplateHeaders
         *
         * @description
         * Defines the column headers for the upload jobs template list view
         */
        function setUploadJobTemplateHeaders() {
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.NAME_LABEL",
            lblClass: "asterix",
            class: "jobListNameLbl",
            attrName: "name",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.LOCATION_TYPE_LABEL",
            lblClass: "asterix",
            class: "jobListLocationTypeLbl",
            attrName: "locationType",
            isRequred: true,
            hasHelperText: true,
            helperText: "JOB_UPLOAD.LOCATION_TYPE_HEADER_HOVER_MSG"
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.LOCATION_CODE_LABEL",
            lblClass: "asterix",
            class: "jobListLocationCodeLbl",
            attrName: "locationCode",
            isRequred: true,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.LAT_LABEL",
            lblClass: "asterix",
            class: "jobListLocationLatitudeLbl",
            attrName: "latitude",
            isRequred: true,
            hasHelperText: true,
            helperText: "JOB_UPLOAD.LATITUDE_HEADER_HOVER_MSG"
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.LON_LABEL",
            lblClass: "asterix",
            class: "jobListLocationLongitudeLbl",
            attrName: "longitude",
            isRequred: true,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_1_LABEL",
            lblClass: "asterix",
            class: "jobListActiveTimeSlot1",
            attrName: "",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_2_LABEL",
            lblClass: "asterix",
            class: "jobListActiveTimeSlot2",
            attrName: "",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_3_LABEL",
            lblClass: "asterix",
            class: "jobListActiveTimeSlot3",
            attrName: "",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.DURATION_LABEL",
            lblClass: "asterix",
            class: "jobListDurationLbl",
            attrName: "duration",
            isRequred: true,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.PRIORITY_LABEL",
            lblClass: "asterix",
            class: "jobListPriorityLbl",
            attrName: "priority",
            isRequred: true,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "COMMON.ACTIONS.ACTIONS",
            class: "jobListActionsLbl",
            attrName: ""
          });
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#setUpUnhandledJobRequestsHeaders
         *
         * @description
         * Defines the column headers for the unhandled job requests
         */
        function setUpUnhandledJobRequestsHeaders() {
          scope.misc.headerList.push({
            hasSearch: true,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: true,
            lbl: "JOB_UPLOAD.REQUEST_ID_LABEL",
            lblClass: "unhandledJobReqIdLbl",
            class: "unhandledJobReqIdLbl",
            attrName: "id",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: true,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.FILE_NAME_LABEL",
            lblClass: "unhandledJobFileLbl",
            class: "unhandledJobFileLbl",
            attrName: "fileName",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "JOB_UPLOAD.TIMESTAMP_LABEL",
            lblClass: "unhandledJobTimestampLbl",
            class: "unhandledJobTimestampLbl",
            attrName: "createdAt",
            isRequred: false,
            hasHelperText: false
          });
          scope.misc.headerList.push({
            hasSearch: false,
            isSearchOpen: false,
            searchTerm: "",
            hasAscendingDescending: false,
            lbl: "",
            lblClass: "unhandledDeleteReqLbl",
            class: "unhandledDeleteReqLbl",
            attrName: "",
            isRequred: false,
            hasHelperText: false
          });

          scope.misc.sortCol.colName = "id";
          scope.misc.sortCol.order = -1;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDataTable#init
         *
         * @description
         * Initializes tsDataTable directive's controller properties based on the current active page and tab.
         * Sets default sorting column and order.
         * Triggers search query computation
         * Defines the button list for the particular list view
         */
        function init() {
          // If reset scroll function is present it's passing the scroll function of directive. so that controller can trigger.
          if(cmnSvc.isObjPresent(scope.resetScroll)) {
            scope.resetScroll({scrollFn: scope.resetScrollPosition});
          }
          if (scope.data.type === "assets") {
            var createPairModal;
            var currentDate = moment();
            currentDate = currentDate.subtract(1, "day");

            var mevList = [],
              fieldOperatorList = [],
              stopWatchFn,
              createPairModal,
              modalDataObj;

            modalDataObj = {
              mevList: mevList,
              fieldOperatorList: fieldOperatorList,
              mevSelected: null,
              fieldOperatorSelected: null,
              pairStartDateSelected: null,
              pairEndDateSelected: null,
              conflictingPairs: null,
              isPairValid: false,
              foIsPotrait: true,
              mevIsPotrait: true,
              minDateTimeLimit: currentDate.toString(),
              cancel: function() {
                createPairModal.deactivate();
                setTimeout(function() {
                  createPairModal.destroy();
                  stopWatchFn();
                }, 60);
              },
              createPair: function() {
                var elementId;
                var modalDomElement = document.getElementsByClassName(
                  "create-pair-modal"
                );
                cmnSvc.loadingMode(true);
                if (
                  cmnSvc.isObjPresent(modalDataObj.mevSelected) &&
                  cmnSvc.isObjPresent(modalDataObj.fieldOperatorSelected) &&
                  cmnSvc.isObjPresent(modalDataObj.pairStartDateSelected) &&
                  cmnSvc.isObjPresent(modalDataObj.pairEndDateSelected)
                ) {
                  var createPairDataObj = {
                    mev_id: modalDataObj.mevSelected.id,
                    field_operator_id: modalDataObj.fieldOperatorSelected.id,
                    start_date: modalDataObj.pairStartDateSelected,
                    end_date: modalDataObj.pairEndDateSelected,
                    status: 1,
                    notes: []
                  };

                  pairSvc.createPairSvc(createPairDataObj).then(
                    function(rs) {
                      cmnSvc.loadingMode(false);

                      stopWatchFn();
                      createPairModal.destroy();

                      var pairId =
                        cmnSvc.isObjPresent(rs) && cmnSvc.isObjPresent(rs.id)
                          ? rs.id
                          : "";
                      var dataObj = {
                        msgList: [
                          "Congratulations!",
                          "Pair #" + pairId.toString() + " created successfully"
                        ]
                      };
                      cmnSvc.openModal("success", undefined, dataObj);

                      if (cmnSvc.isObjPresent(pairId)) {
                        scope.goToPage(
                          "root.pair_detail",
                          1,
                          pairId,
                          pairId,
                          true
                        );
                      }
                    },
                    function(err) {
                      cmnSvc.loadingMode(false);

                      // #72234
                      // stopWatchFn();
                      // createPairModal.destroy();

                      cmnSvc.processErrorAndShowModal(err);
                    }
                  );
                }
              },
              mevImageOrientation: function(imgUri) {
                cmnSvc.isPotrait(imgUri).then(function(rs) {
                  modalDataObj.mevIsPotrait = rs;
                });
              },
              foImageOrientation: function(imgUri) {
                cmnSvc.isPotrait(imgUri).then(function(rs) {
                  modalDataObj.foIsPotrait = rs;
                });
              }
            };

            scope.misc.btnList = [];

            scope.misc.btnList.push({
              openAsModal: true,
              createPairModal: createPairModal,
              modalDataObj: modalDataObj,
              openModalFn: function() {
                // Clear existing modal data
                modalDataObj.mevSelected = null;
                modalDataObj.fieldOperatorSelected = null;
                modalDataObj.pairStartDateSelected = null;
                modalDataObj.pairEndDateSelected = null;
                modalDataObj.conflictingPairs = null;
                modalDataObj.isPairValid = false;

                var queryParam = {
                  pairs_page: true
                };

                cmnSvc.loadingMode(true);
                assetSvc
                  .getMevsSvc(queryParam)
                  .then(function(mevsRes) {
                    modalDataObj.mevList = mevsRes;
                    return assetSvc.getFieldOperatorsSvc(queryParam);
                  })
                  .then(function(fieldOperatorsRes) {
                    modalDataObj.fieldOperatorList = fieldOperatorsRes;
                    initCreatePairModal();
                    createPairModal.activate();
                    cmnSvc.loadingMode(false);
                  });
              },
              watchFn: function(modalDataObjArg) {
                stopWatchFn = scope.$watchGroup(
                  [
                    function() {
                      return modalDataObjArg.mevSelected;
                    },
                    function() {
                      return modalDataObjArg.fieldOperatorSelected;
                    },
                    function() {
                      return modalDataObjArg.pairStartDateSelected;
                    },
                    function() {
                      return modalDataObjArg.pairEndDateSelected;
                    }
                  ],
                  function(newValues, oldValues) {
                    modalDataObjArg.isPairValid = false;
                    modalDataObj.isDateRangeValid = true;
                    modalDataObj.isStartDateInPast = false;
                    modalDataObj.isStartFormatValid = true;
                    modalDataObj.isEndDateInPast = false;
                    modalDataObj.isEndFormatValid = true;

                    if (
                      cmnSvc.isObjPresent(newValues[2]) &&
                      cmnSvc.isObjPresent(newValues[3])
                    ) {
                      var pairDateRange = {
                        startDate: newValues[2],
                        endDate: newValues[3]
                      };
                        
                      modalDataObj.isStartFormatValid = cmnSvc.validateDateTimeFormat(pairDateRange.startDate, "YYYY-MM-DD");    
                      modalDataObj.isEndFormatValid = cmnSvc.validateDateTimeFormat(pairDateRange.endDate, "YYYY-MM-DD");
                        
                      if(!modalDataObj.isStartFormatValid || !modalDataObj.isEndFormatValid) {
                          return;
                      }
                        
                      modalDataObj.isStartDateInPast = !checkPastDateSelection(
                        pairDateRange.startDate
                      );
                      modalDataObj.isEndDateInPast = !checkPastDateSelection(
                        pairDateRange.endDate
                      );

                      if (
                        !modalDataObj.isStartDateInPast &&
                        !modalDataObj.isEndDateInPast
                      ) {
                        //Checks date range only if dates are not in past
                        modalDataObj.isDateRangeValid = dateRangeValidation(
                          pairDateRange
                        );
                      }

                      if (
                        !modalDataObj.isDateRangeValid ||
                        modalDataObj.isStartDateInPast ||
                        modalDataObj.isEndDateInPast
                      ) {
                        return;
                      }
                    }
                    for (
                      var i = 0, length = newValues.length;
                      i < length;
                      i++
                    ) {
                      if (!cmnSvc.isObjPresent(newValues[i])) {
                        return;
                      }
                    }

                    var checkPairConflictDataObj = {
                      mev_id: newValues[0].id,
                      field_operator_id: newValues[1].id,
                      start_date: newValues[2],
                      end_date: newValues[3]
                    };
                    pairSvc.checkPairConflictSvc(checkPairConflictDataObj).then(
                      function(rs) {
                        if (cmnSvc.getObjType(rs) == "array" && rs.length > 0) {
                          modalDataObjArg.conflictingPairs = rs;
                        } else {
                          modalDataObjArg.conflictingPairs = null;
                          modalDataObjArg.isPairValid = true;
                        }
                      },
                      function(err) {
                        modalDataObjArg.conflictingPairs = null;
                      }
                    );
                  }
                );
              },
              lbl: "ASSETS.PAIR.NEW_PAIR_LABEL"
            });

            function initCreatePairModal() {
              createPairModal = new ModalFactory({
                class: "default dialog create-pair-modal",
                overlay: true,
                overlayClose: "false",
                templateUrl: "views/pair/pair_create.html",
                contentScope: {
                  obj: modalDataObj
                }
              });
              scope.misc.btnList[0].createPairModal = createPairModal;
            }

            scope.$watch("data.currentTab", function(newValue, oldValue) {
              changeAssetsHeaders();
            });
          } else if (scope.data.type == "specialEvents") {
            setSpecialEventsHeaders();
            scope.misc.btnList = [];
            scope.misc.btnList.push({
              stateName: "root.create_special_event",
              lbl: "SPECIAL_EVENTS.NEW_SPECIAL_EVENT"
            });
          } else if (scope.data.type == "enforcementLocations") {
            setEnforcementLocationsHeaders();
            scope.misc.btnList = [
              {
                type: "car_park",
                stateName: "root.update_car_park",
                lbl: "ENFORCEMENT_LOCATIONS.REP_AUTOMATIC_JOB_CONFIGURATION"
              }
            ];
          }
          scope.misc.searchFilterQuery = "";

          if (scope.data.type == "uploadJobList") {
            setUploadJobListHeaders();
          }

          if (scope.data.type == "uploadJobTemplate") {
            setUploadJobTemplateHeaders();
          }

          if (
            scope.data.type == "unhandledUploadJobs" ||
            scope.data.type == "unhandledTemplateJobs"
          ) {
            setUpUnhandledJobRequestsHeaders();
          }
        }

        init();
      }
    };
  }
})();
