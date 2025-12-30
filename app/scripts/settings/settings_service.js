/**
 * @ngdoc service
 * @name settingsService
 * @module settings
 *
 * @requires commonService
 * @requires httpRequestService
 *
 * @description
 * Defines the service factory function for `settings` module
 */
(function () {
    "use strict";

    angular.module("settings").service("settingsService", settingsService);

    settingsService.$inject = ["commonService", "httpRequestService"];

    /**
     * @ngdoc method
     * @name settingsService#settingsService
     *
     * @param {service} commonService Contains common utility service functions.
     * @param {service} httpRequestService Service that facilitates API interactions
     *
     * @description
     * Defines service functions that invoke the APIs needed to support the settings page functionality
     */
    function settingsService(commonService, httpRequestService) {
        var service = this;
        service.getSettingsSvc = getSettingsSvc;
        service.updateSystemSettingsSvc = updateSystemSettingsSvc;
        service.createAlertSvc = createAlertSvc;
        service.updateAlertSvc = updateAlertSvc;
        service.deleteAlertSvc = deleteAlertSvc;
        service.updatePermissionSettingsSvc = updatePermissionSettingsSvc;

        /* ======================================== Var ==================================================== */
        service.settings = {};

        /* ======================================== Services =============================================== */
        var cmnSvc = commonService;
        var httpSvc = httpRequestService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name settingsService#getSettingsSvc
         *
         * @param {string} settingsType Contains type of settings whose details needs to be fetched
         *
         * @description
         * Invokes `http` function to make `GET /settings/system` API call to fetch settings related to settings
         *
         * @returns {promise} Promise object containing the resolved and processed success response or rejected error object
         */
        function getSettingsSvc(settingsType) {
            var deferred = cmnSvc.$q.defer();
            if (settingsType == "system") {
                httpSvc.http("get_system_settings", undefined, undefined, true).then(
                    function (rs) {
                        deferred.resolve(processSettingsList(rs.data, "system"));
                    },
                    function (err) {
                        deferred.reject(err);
                    }
                );
            } else if (settingsType == "alerts") {
                httpSvc.http("get_alerts_settings", undefined, undefined, true).then(
                    function (rs) {
                        deferred.resolve(processSettingsList(rs.data, "alerts"));
                    },
                    function (err) {
                        deferred.reject(err);
                    }
                );
            } else if (settingsType == "permissions") {
                httpSvc
                    .http("get_permission_settings", undefined, undefined, true)
                    .then(
                        function (rs) {
                            deferred.resolve(processPermissionSettings(rs.data));
                        },
                        function (err) {
                            deferred.reject(err);
                        }
                    );
            }
            return deferred.promise;
        }

        /**
         * @ngdoc method
         * @name settingsService#updateSystemSettingsSvc
         *
         * @param {object} systemObj Request object for `PUT /settings/:systemSettingsId/update_system` API call
         * @param {number} systemSettingsId ID of the system settings
         *
         * @description
         * Invokes `http` function to make `PUT /settings/:systemSettingsId/update_system` API call to update settings related to system
         *
         * @returns {promise} Promise object containing the resolved success response or rejected error object
         */
        function updateSystemSettingsSvc(systemObj, systemSettingsId) {
            var deferred = cmnSvc.$q.defer();
            httpSvc
                .http(
                    "update_system_settings",
                    undefined,
                    systemObj,
                    true,
                    systemSettingsId
                )
                .then(
                    function (rs) {
                        deferred.resolve(rs);
                    },
                    function (err) {
                        deferred.reject(err);
                    }
                );
            return deferred.promise;
        }

        /**
         * @ngdoc method
         * @name settingsService#createAlertSvc
         *
         * @param {Object} alertObj Request object for `POST settings/create_alert` API call
         *
         * @description
         * Invokes `http` function to make `POST settings/create_alert` API call to create new alert
         *
         * @returns {promise} Promise object containing the resolved success response or rejected error object
         */
        function createAlertSvc(alertObj) {
            var deferred = cmnSvc.$q.defer();
            httpSvc.http("create_alert_settings", undefined, alertObj, true).then(
                function (rs) {
                    deferred.resolve(rs);
                },
                function (err) {
                    deferred.reject(err);
                }
            );
            return deferred.promise;
        }

        /**
         * @ngdoc method
         * @name settingsService#updateAlertSvc
         *
         * @param {Object} alertObj Request object for `PUT settings/:alertId/update_alert` API call
         * @param {Integer} alertSettingsId Contains alert settings id
         *
         * @description
         * Invokes `http` function to make `PUT settings/:alertId/update_alert` API call to update existing alert
         *
         * @returns {promise} Promise object containing the resolved success response or rejected error object
         */
        function updateAlertSvc(alertObj, alertSettingsId) {
            var deferred = cmnSvc.$q.defer();
            httpSvc
                .http(
                    "update_alert_settings",
                    undefined,
                    alertObj,
                    true,
                    alertSettingsId
                )
                .then(
                    function (rs) {
                        deferred.resolve(rs);
                    },
                    function (err) {
                        deferred.reject(err);
                    }
                );
            return deferred.promise;
        }

        /**
         * @ngdoc method
         * @name settingsService#deleteAlertSvc
         *
         * @param {Integer} alertSettingsId Contains alert settings id
         *
         * @description
         * Invokes `http` function to make `DELETE settings/:alertId/delete_alert` API call to delete existing alert
         *
         * @returns {promise} Promise object containing the resolved success response or rejected error object
         */
        function deleteAlertSvc(alertSettingsId) {
            var deferred = cmnSvc.$q.defer();
            httpSvc
                .http(
                    "delete_alert_settings",
                    undefined,
                    undefined,
                    true,
                    alertSettingsId
                )
                .then(
                    function (rs) {
                        deferred.resolve(rs);
                    },
                    function (err) {
                        deferred.reject(err);
                    }
                );
            return deferred.promise;
        }

        /**
         * @ngdoc method
         * @name settingsService#updatePermissionSettingsSvc
         *
         * @param {Object} permissionObj Request object for `PUT company_roles` API call
         *
         * @description
         * Invokes `http` function to make `PUT company_roles` API call to update set of permissions
         *
         * @returns {promise} Promise object containing the resolved success response or rejected error object
         */
        function updatePermissionSettingsSvc(permissionObj) {
            var deferred = cmnSvc.$q.defer();
            httpSvc
                .http("update_permission_settings", undefined, permissionObj, true)
                .then(
                    function (rs) {
                        deferred.resolve(rs);
                    },
                    function (err) {
                        deferred.reject(err);
                    }
                );
            return deferred.promise;
        }
        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method
         * @name settingsService#processPermissionSettings
         *
         * @param {Object} response Response object returned by `GET /company_roles` API call containing permission settings
         *
         * @description
         * Process the permission list returned by server to populate the corresponding front-end object
         *
         * @returns {Object} Object containing the processed settings data
         */
        function processPermissionSettings(response) {
            var permissions = [];

            //Formats permission array comes in the GET request
            var formatPermissions = function (permissionObj) {
                var permissionsList = [];
                for (var resource in permissionObj) {
                    var resourceObj = {
                        resourcePermissions: []
                    };
                    resourceObj["resourceName"] = resource.replace(/_/g, " ");
                    permissionObj[resource].forEach(function (permission) {
                        resourceObj["resourcePermissions"].push({
                            id: permission.id,
                            label: permission.label,
                            onlyAdmin: permission.only_admin,
                            enabled: permission.enabled
                        });
                    });
                    permissionsList.push(resourceObj);
                }

                return permissionsList;
            };

            response.forEach(function (element) {
                permissions.push({
                    roleId: element.id,
                    roleName: element.name,
                    permissions: formatPermissions(element.permissions)
                });
            });

            return permissions;
        }

        /**
         * @private
         * @ngdoc method
         * @name settingsService#processSettingsList
         *
         * @param {Object} settingsRespObj Response object returned by `GET /settings/system` API call containing settings
         * @param {String} settingsType Contains type of settings object fetched
         *
         * @description
         * Process the settings list returned by server to populate the corresponding front-end object
         *
         * @returns {Object} Object containing the processed settings data
         */
        function processSettingsList(settingsRespObj, settingsType) {
            var settingsObj = {},
                speedDetails = [],
                idlingDetails = [],
                maintenanceDetails = [],
                outOfRangeDetails = [],
                delayedJobDetails = [];
            var faultyEquipment = {},
                engineStatus = {},
                responseTime = {},
                emergency = {},
                jobMissed = {};


            if (settingsType == "alerts") {
                angular.forEach(settingsRespObj, function (elem, key) {
                    switch (elem.rule_type) {
                        case "faulty_equipment":
                            faultyEquipment = {
                                id: elem.id,
                                value: elem.is_active
                            }
                            break;
                        case "engine_on":
                        case "engine_off":
                            engineStatus = {
                                id: elem.id,
                                value: elem.is_active
                            }
                            break;
                        case "response_time":
                            responseTime = {
                                id: elem.id,
                                value: elem.is_active
                            }
                            break;
                        case "emergency":
                            emergency = {
                                id: elem.id,
                                value: elem.is_active
                            }
                            break;
                        case "job_missed":
                            jobMissed = {
                                id: elem.id,
                                value: elem.is_active
                            }
                            break;
                        case "over_speeding":
                            var speedObj = {
                                id: elem.id,
                                isActive: elem.is_active,
                                isAll: elem.is_all,
                                value: elem.speed_limit,
                                mevs: cmnSvc.isObjPresent(elem.mev_ids) ? elem.mev_ids : (elem.is_all && [-1]),
                                delayDuration: elem.speed_duration
                            };
                            speedDetails.push(speedObj);
                            break;
                        case "idling":
                            var idlingObj = {
                                id: elem.id,
                                isActive: elem.is_active,
                                isAll: elem.is_all,
                                value: elem.idling_duration,
                                mevs: cmnSvc.isObjPresent(elem.mev_ids) ? elem.mev_ids : (elem.is_all && [-1])
                            };
                            idlingDetails.push(idlingObj);
                            break;
                        case "maintenance":
                            var maintenanceObj = {
                                id: elem.id,
                                isActive: elem.is_active,
                                isAll: elem.is_all,
                                value: elem.maintenance_mileage,
                                mevs: cmnSvc.isObjPresent(elem.mev_ids) ? elem.mev_ids : (elem.is_all && [-1])
                            };
                            maintenanceDetails.push(maintenanceObj);
                            break;
                        case "out_of_range":
                            var outOfRangeObj = {
                                id: elem.id,
                                isActive: elem.is_active,
                                allType: elem.for_mev ? 0 : 1,
                                forMev: elem.for_mev,
                                forEht: elem.for_eht,
                                isAll: elem.is_all,
                                value: elem.out_of_range_duration,
                                selectedAsset: cmnSvc.isObjPresent(elem.mev_ids) ? elem.mev_ids : (elem.eht_ids || [-1])
                            };
                            outOfRangeDetails.push(outOfRangeObj);
                            break;
                        case "job_delay":
                            var delayedJobObj = {
                                id: elem.id,
                                isActive: elem.is_active,
                                jobType: elem.job_delay_job_type_id,
                                isAll: elem.is_all,
                                geofence: elem.job_delay_geo_fence,
                                time: elem.job_delay_duration,
                                mevs: cmnSvc.isObjPresent(elem.mev_ids) ? elem.mev_ids : (elem.is_all && [-1])
                            };
                            delayedJobDetails.push(delayedJobObj);
                            break;
                    }
                });
            }

            if (settingsType == "system") {
                settingsObj[settingsType] = {
                    id: settingsRespObj.id,
                    iterationsLimit: settingsRespObj.iterations_limit,
                    fixedCost: settingsRespObj.fixed_cost,
                    distanceCost: settingsRespObj.distance_cost,
                    transportTimeCost: settingsRespObj.transport_time_cost,
                    waitingTimeCost: settingsRespObj.waiting_time_cost,
                    serviceTimeCost: settingsRespObj.service_time_cost,
                    useCostMatrix: settingsRespObj.use_cost_matrix,
                    jobArrivalGeofenceDistance: settingsRespObj.job_arrival_geofence_distance,
                    routingMode: settingsRespObj.routing_mode,
                    routingSpeedFactor: settingsRespObj.routing_speed_factor,
                    createJobFromJobTemplate: settingsRespObj.create_job_from_job_template
                };
            } else if (settingsType == "alerts") {
                settingsObj[settingsType] = {
                    overSpeeding: speedDetails,
                    engineStatus: engineStatus,
                    idling: idlingDetails,
                    preventiveMaintenance: maintenanceDetails,
                    outOfRange: outOfRangeDetails,
                    responseTime: responseTime,
                    jobMissed: jobMissed,
                    faultyEquipment: faultyEquipment,
                    emergency: emergency,
                    jobDelay: delayedJobDetails
                };
            }
            return settingsObj[settingsType];
        }
    }
})();
