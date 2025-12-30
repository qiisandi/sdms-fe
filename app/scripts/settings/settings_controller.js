/**
 * @ngdoc type
 * @name settingsController
 * @module settings
 *
 * @requires $translate
 * @requires translationHelper
 * @requires sessionService
 * @requires commonService
 * @requires rootService
 * @requires settingsService
 * @requires configHelper
 * @requires assetService
 * @requires $timeout
 * @requires $state
 *
 * @description  
 * This defines the constructor for settingsController.
 * Retrieves settings details as per the option chosen and shows related settings in UI along with option to modify the data.
 */
(function () {

    'use strict';

    angular.module('settings')
        .controller('settingsController', settingsController);

    settingsController.$inject = ['$translate', 'translationHelper', 'sessionService', 'commonService', 'rootService', 'settingsService', 'configHelper', 'assetService', '$timeout', '$state', '$scope'];

    /**
     * @ngdoc method
     * @name settingsController#settingsController
     *
     * @param {service} $translate Built in service by Angular to provide functions that facilitate translation.
     * @param {provider} translationHelper Contains translations for all text used in the application.
     * @param {service} sessionService Contains utility service functions related to session.
     * @param {service} commonService Contains common utility service functions.
     * @param {service} rootService Contains service functions that facilitate state changes and API interactions for root template.
     * @param {service} settingsService Contains service functions that facilitate  API interactions for settings page.
     * @param {service} configHelper Contains the configuration related job status and types
     * @param {service} assetService Contains service functions that facilitate API interactions for asset page
     * @param {Object} $timeout Built in service by Angular to provide setTimeout support
     * @param {service} $state Built in service by Angular to provide state support.   
     *
     * @description
     * Defines constructor function for the setting page controller
     */
    function settingsController($translate, translationHelper, sessionService, commonService, rootService, settingsService, configHelper, assetService, $timeout, $state, $scope) {
        var vm = this;
        vm.switchView = switchView;
        vm.editForm = editForm;
        vm.saveForm = saveForm;
        vm.cancelEdit = cancelEdit;
        vm.isInvalid = isInvalid;
        vm.isRequiredAttributeNotPresent = isRequiredAttributeNotPresent;
        vm.isErrorInValidation = isErrorInValidation;
        vm.addNewRule = addNewRule;
        vm.toggleState = toggleState;
        vm.selectionChange = selectionChange;
        vm.editAlert = editAlert;
        vm.deleteAlert = deleteAlert;
        vm.activateAlert = activateAlert;
        vm.deactivateAlert = deactivateAlert;
        vm.updateAlert = updateAlert;
        vm.cancelEditAlert = cancelEditAlert;
        vm.saveNewAlert = saveNewAlert;
        vm.cancelNewAlert = cancelNewAlert;
        vm.isInvalidTimeFormat = isInvalidTimeFormat;
        vm.isInvalidTimeRange = isInvalidTimeRange;
        vm.assetTypeChangeInUpdate = assetTypeChangeInUpdate;

        /* ======================================== Var ==================================================== */
        const SYSTEM_SETTINGS_TYPE_CONST = 'system';
        const PERMISSION_SETTINGS_TYPE_CONST = 'permissions';
        const ALERT_SETTINGS_TYPE_CONST = 'alerts';
        vm.activeDaysArray = [
            {
                id: 0,
                name: 'COMMON.DAYS.SUNDAY_FULL_LABEL'
            },
            {
                id: 1,
                name: 'COMMON.DAYS.MONDAY_FULL_LABEL'
            },
            {
                id: 2,
                name: 'COMMON.DAYS.TUESDAY_FULL_LABEL'
            },
            {
                id: 3,
                name: 'COMMON.DAYS.WEDNESDAY_FULL_LABEL'
            },
            {
                id: 4,
                name: 'COMMON.DAYS.THURSDAY_FULL_LABEL'
            },
            {
                id: 5,
                name: 'COMMON.DAYS.FRIDAY_FULL_LABEL'
            },
            {
                id: 6,
                name: 'COMMON.DAYS.SATURDAY_FULL_LABEL'
            }
        ];
        vm.assetTypeArray = [
            {
                id: 0,
                name: 'MEV'
            },
            {
                id: 1,
                name: 'EHT'
            }
        ];
        vm.mevArray = [{
            id: -1,
            name: 'MISC.LOADING'
        }];
        vm.ehtArray = [{
            id: -1,
            name: 'MISC.LOADING'
        }];

        vm.isEditAllowed = false;

        vm.subMenuList = {
            system: {
                title: 'SETTINGS.SUB_MENU.SYSTEM_LABEL',
                state: 'root.settings.system',
                isEdit: true
            },
            permissions: {
                title: 'SETTINGS.SUB_MENU.PERMISSION_LABEL',
                state: 'root.settings.permissions',
                isEdit: true
            },
            alerts: {
                title: 'SETTINGS.SUB_MENU.ALERTS_LABEL',
                state: 'root.settings.alerts',
                isEdit: false
            }
        };

        vm.misc = {
            currentTab: '',
            title: ''
        };

        vm.formObj = {
            profile: {},
            system: {
                iterationsLimit: {
                    headerLbl: 'SETTINGS.MISC.SCHEDULER_LABEL',
                    descLbl: 'SETTINGS.MISC.SCHEDULER_DESC_MSG',
                    subHeaderLbl: 'SETTINGS.MISC.ITERATION_LABEL',
                    subHeaderDescLbl: 'SETTINGS.MISC.ITERATION_DESC_MSG',
                    subHeaderQstnLbl: 'SETTINGS.MISC.ITERATION_DESC_QSTN',
                    type: 'number',
                    name: 'iterationsLimit',
                    isValid: true,
                    min: 3,
                    max: 4,
                    val: '',
                    range: '100 to 9999'
                },
                jobArrivalGeofenceDistance: {
                    headerLbl: 'SETTINGS.MISC.JOB_LABEL',
                    descLbl: 'SETTINGS.MISC.JOB_DESC_MSG',
                    subHeaderLbl: 'SETTINGS.MISC.ARRIVAL_DETECTION_LABEL',
                    subHeaderDescLbl: 'SETTINGS.MISC.ARRIVAL_DETECTION_DESC_MSG',
                    subHeaderQstnLbl: 'SETTINGS.MISC.ARRIVAL_DETECTION_DESC_QSTN',
                    type: 'number',
                    name: 'jobArrivalGeofenceDistance',
                    isValid: true,
                    min: 1,
                    max: 4,
                    val: '',
                    range: '1 to 9999',
                    unit: 'SETTINGS.UNITS.METRE_LABEL'
                },
                routingMode: {
                    headerLbl: 'SETTINGS.MISC.ROUTING_LABEL',
                    descLbl: 'SETTINGS.MISC.ROUTING_DESC_MSG',
                    subHeaderLbl: 'SETTINGS.MISC.MODE_LABEL',
                    subHeaderQstnLbl: 'SETTINGS.MISC.MODE_DESC_QSTN',
                    name: 'routingMode',
                    type: 'radio',
                    val: '',
                    isValid: true,
                    valueSets: [0, 1],
                    valueSetLabel1: 'SETTINGS.MISC.FASTEST_ROUTE_LABEL',
                    valueSetLabel2: 'SETTINGS.MISC.SHORTEST_ROUTE_LABEL',
                },
                routingSpeedFactor: {
                    headerLbl: 'SETTINGS.MISC.SPEED_FACTOR_LABEL',
                    descLbl: 'SETTINGS.MISC.SPEED_FACTOR_DESC_MSG',
                    subHeaderQstnLbl: 'SETTINGS.MISC.SPEED_FACTOR_DESC_QSTN',
                    type: 'number',
                    name: 'routingSpeedFactor',
                    isValid: true,
                    min: 0.1,
                    max: 1,
                    val: '',
                    range: '0.1 to 1',
                },
                cost_factor: {
                    headerLbl: 'SETTINGS.MISC.COST_FACTOR_LABEL',
                    descLbl: 'SETTINGS.MISC.COST_FACTOR_DESC_MSG',
                    subHeaderQstnLbl: 'SETTINGS.MISC.COST_FACTOR_DESC_QSTN',
                    type: 'number',
                    isValid: true,
                    costValue: {
                        fixedCost: {
                            lbl: 'SETTINGS.MISC.FIXED_COST_LABEL',
                            min: 0,
                            max: 15,
                            val: '',
                            name: 'cost_factor.fixedCost',
                            unit: 'SETTINGS.UNITS.SGD_LABEL'
                        },
                        transportTimeCost: {
                            lbl: 'SETTINGS.MISC.TRANSPORT_TIME_COST_LABEL',
                            min: 0,
                            max: 15,
                            val: '',
                            name: 'cost_factor.transportTimeCost',
                            unit: 'SETTINGS.UNITS.SGD_LABEL'
                        },
                        distanceCost: {
                            lbl: 'SETTINGS.MISC.DISTANCE_COST_LABEL',
                            min: 0,
                            max: 15,
                            val: '',
                            name: 'cost_factor.distanceCost',
                            unit: 'SETTINGS.UNITS.SGD_LABEL'
                        },
                        waitingTimeCost: {
                            lbl: 'SETTINGS.MISC.WAITING_TIME_LABEL',
                            min: 0,
                            max: 15,
                            val: '',
                            name: 'cost_factor.waitingTimeCost',
                            unit: 'SETTINGS.UNITS.SGD_LABEL'
                        },
                        serviceTimeCost: {
                            lbl: 'SETTINGS.MISC.SERVICE_TIME_LABEL',
                            min: 0,
                            max: 15,
                            val: '',
                            name: 'cost_factor.serviceTimeCost',
                            unit: 'SETTINGS.UNITS.SGD_LABEL'
                        },
                    }
                },
                createJobFromJobTemplate: {
                    headerLbl: 'SETTINGS.MISC.CREATE_JOB_FROM_JOB_TEMPLATE_LABEL',
                    descLbl: 'SETTINGS.MISC.CREATE_JOB_FROM_JOB_TEMPLATE_DESC_MSG',
                    type: 'toggle',
                    name: 'createJobFromJobTemplate',
                    val: 'true'
                },
            },
            permissions: {

            },
            alerts: {
                faultyEquipment: {
                    headerLbl: 'SETTINGS.MISC.FAULTY_EQUIPMENT_LABEL',
                    descLbl: 'SETTINGS.MISC.FAULTY_EQUIPMENT_DESC_MSG',
                    type: 'toggle',
                    name: 'faultyEquipment',
                    val: 'true'
                },
                overSpeeding: {
                    headerLbl: 'SETTINGS.MISC.OVER_SPEEDING_LABEL',
                    descLbl: 'SETTINGS.MISC.OVER_SPEEDING_DESC_MSG',
                    type: 'table',
                    name: 'overSpeeding',
                    headers: [
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.MEV_LABEL',
                            class: 'assetHeader'
                            },
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.SPEED_LIMIT_LABEL',
                            class: 'speedLimitHeader'
                            },
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.DURATION_LABEL',
                            class: 'timeLimitdHeader'
                            }
                        ],
                    contents: [
                        {
                            type: 'multi-dropdown',
                            val: null,
                            options: vm.mevArray
                        },
                        {
                            type: 'number',
                            val: null,
                            unit: 'speed'
                        },
                        {
                            type: 'inclusive-zero-numbers',
                            val: null,
                            unit: 'time'
                        }
                    ],
                    savedContents: [],
                    newRuleLbl: 'SETTINGS.MISC.NEW_ALERT_RULE_LABEL',
                    isNewSectionVisible: false
                },
                idling: {
                    headerLbl: 'SETTINGS.MISC.IDLING_LABEL',
                    descLbl: 'SETTINGS.MISC.IDLING_DESC_MSG',
                    type: 'table',
                    name: 'idling',
                    headers: [
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.MEV_LABEL',
                            class: 'assetHeader'
                            },
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.IDLING_TIME_THRESHOLD_LABEL',
                            class: 'idlingTimeHeader'
                            }
                        ],
                    contents: [
                        {
                            type: 'multi-dropdown',
                            val: null,
                            options: vm.mevArray
                        },
                        {
                            type: 'number',
                            val: null,
                            unit: 'time'
                        }
                    ],
                    savedContents: [],
                    newRuleLbl: 'SETTINGS.MISC.NEW_ALERT_RULE_LABEL',
                    isNewSectionVisible: false
                },
                engineStatus: {
                    headerLbl: 'SETTINGS.MISC.ENGINE_STATUS_LABEL',
                    descLbl: 'SETTINGS.MISC.ENGINE_STATUS_DESC_MSG',
                    type: 'toggle',
                    name: 'engineStatus',
                    val: 'true'
                },
                preventiveMaintenance: {
                    headerLbl: 'SETTINGS.MISC.PREVENTIVE_MAINTENANCE_LABEL',
                    descLbl: 'SETTINGS.MISC.PREVENTIVE_MAINTENANCE_DESC_MSG',
                    type: 'table',
                    name: 'preventiveMaintenance',
                    headers: [
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.MEV_LABEL',
                            class: 'assetHeader'
                        },
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.MILEAGE_THRESHOLD_LABEL',
                            class: 'mileageThresholdHeader'
                        }
                    ],
                    contents: [
                        {
                            type: 'multi-dropdown',
                            val: null,
                            options: vm.mevArray
                        },
                        {
                            type: 'number',
                            val: null,
                            unit: 'mileage'
                        }
                    ],
                    savedContents: [],
                    newRuleLbl: 'SETTINGS.MISC.NEW_ALERT_RULE_LABEL',
                    isNewSectionVisible: false
                },
                emergency: {
                    headerLbl: 'SETTINGS.MISC.EMERGENCY_LABEL',
                    descLbl: 'SETTINGS.MISC.EMERGENCY_DESC_MSG',
                    type: 'toggle',
                    name: 'emergency',
                    val: 'true'
                },
                outOfRange: {
                    headerLbl: 'SETTINGS.MISC.OUT_OF_RANGE_LABEL',
                    descLbl: 'SETTINGS.MISC.OUT_OF_RANGE_DESC_MSG',
                    type: 'table',
                    name: 'outOfRange',
                    headers: [
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.ASSET_TYPE_LABEL',
                            class: 'assetTypeHeader'
                        },
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.ASSET_LABEL',
                            class: 'assetHeader'
                        },
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.TIME_LIMIT_LABEL',
                            class: 'timeLimitdHeader'
                        }
                    ],
                    contents: [
                        {
                            type: 'dropdown',
                            val: null,
                            options: vm.assetTypeArray
                        },
                        {
                            type: 'multi-dropdown',
                            val: null,
                            options: []
                        },
                        {
                            type: 'number',
                            val: null,
                            unit: 'time'
                        }
                    ],
                    savedContents: [],
                    newRuleLbl: 'SETTINGS.MISC.NEW_ALERT_RULE_LABEL',
                    isNewSectionVisible: false
                },
                jobDelay: {
                    headerLbl: 'SETTINGS.MISC.JOB_DELAY_LABEL',
                    descLbl: 'SETTINGS.MISC.JOB_DELAY_DESC_MSG',
                    type: 'table',
                    name: 'jobDelay',
                    headers: [
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.JOB_TYPE_LABEL',
                            class: 'jobTypeHeader'
                        },
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.MEV_LABEL',
                            class: 'assetHeader'
                        },
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.GEO_FENCE_LABEL',
                            class: 'geoFenceHeader'
                        },
                        {
                            label: 'SETTINGS.ALERT_TABLE_HEADERS.TIME_BUFFER_LABEL',
                            class: 'timeBufferHeader'
                        }
                    ],
                    contents: [
                        {
                            type: 'dropdown',
                            val: null,
                            class: 'dropdown',
                            options: getJobTypeArray()
                        },
                        {
                            type: 'multi-dropdown',
                            val: null,
                            options: vm.mevArray
                        },
                        {
                            type: 'number',
                            val: null,
                            unit: 'distance'
                        },
                        {
                            type: 'number',
                            val: null,
                            unit: 'time'
                        }
                    ],
                    savedContents: [],
                    newRuleLbl: 'SETTINGS.MISC.NEW_ALERT_RULE_LABEL',
                    isNewSectionVisible: false
                },
                jobMissed: {
                    headerLbl: 'SETTINGS.MISC.JOB_MISSED_LABEL',
                    descLbl: 'SETTINGS.MISC.JOB_MISSED_DESC_MSG',
                    type: 'toggle',
                    name: 'jobMissed',
                    val: 'true'
                },
                responseTime: {
                    headerLbl: 'SETTINGS.MISC.RESPONSE_TIME_LABEL',
                    descLbl: 'SETTINGS.MISC.RESPONSE_TIME_DESC_MSG',
                    type: 'toggle',
                    name: 'responseTime',
                    val: 'true'
                }
            }
        };

        var formObjIntialState = {};
        var currentLangObj = translationHelper.getTranslationType($translate.use());
        var jobTypeArray;
        var selectAllOption = {
            id: -1,
            name: 'SETTINGS.MISC.SELECT_ALL_LABEL'
        };

        vm.userRole = sessionService.userData.role;
        vm.permission = {
            isManageSettingsAllowed: sessionService.userData.permissions['manage_system_settings'],
            isCreateAlertAllowed: sessionService.userData.permissions['manage_alerts_settings'],
            isUpdateAlertAllowed: sessionService.userData.permissions['manage_alerts_settings'],
            isDeleteAlertAllowed: sessionService.userData.permissions['manage_alerts_settings'],
            isUpdatePermissionAllowed: sessionService.userData.permissions['manage_permissions'],
            isAuditLogViewAllowed: sessionService.userData.permissions['audit_logs']
        };

        if (vm.permission.isAuditLogViewAllowed) {
            vm.subMenuList.auditLog = {
                title: 'SETTINGS.SUB_MENU.AUDIT_LOG_LABEL',
                state: 'root.settings.audit_log',
                isEdit: false
            }
        }

        /* ======================================== Services =============================================== */
        var svc = settingsService;
        var cmnSvc = commonService;
        var sessionSvc = sessionService;
        var rootSvc = rootService;
        var assetSvc = assetService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method  
         * @name settingsController#switchView 
         *
         * @param {string} recordName Contains the option name in settings page e.g - Profile, System etc.
         *
         * @description
         * Changes the page view as per the Option chosen by user in settings page.
         * This also checks if the edit view is open or not in the selected view and shows alert message regarding loss of unsaved changes.
         */
        function switchView(recordName) {
            if (cmnSvc.isObjPresent(vm.subMenuList[recordName])) {
                if (cmnSvc.isObjPresent(vm.subMenuList[recordName])) {
                    if (vm.isEditAllowed) {
                        var dataObj = {
                            msgList: [currentLangObj.SETTINGS.NOTIFICATION.UNSAVED_CHANGES_LOST_MSG],
                            yesBtn: function () {
                                vm.isEditAllowed = false;
                                vm.misc.currentTab = recordName;
                                vm.misc.title = vm.subMenuList[recordName].title;
                                fetchSettingsDetails(recordName);
                                rootSvc.goToPage(vm.subMenuList[recordName].state, undefined, undefined, undefined, undefined, false);
                            }
                        };
                        cmnSvc.openModal('alert', undefined, dataObj);
                    } else {
                        angular.copy(formObjIntialState, vm.formObj);
                        fetchSettingsDetails(recordName);
                        vm.misc.currentTab = recordName;
                        vm.misc.title = vm.subMenuList[recordName].title;
                        rootSvc.goToPage(vm.subMenuList[recordName].state, undefined, undefined, undefined, undefined, false);
                    }
                }
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#isInvalid 
         *
         * @param {string} attrName Contains the attribute name of the form on which the validation check will be performed
         *
         * @description
         * It checks if user has put the correct data for the selected attribute and sets the related isValid property.
         *
         * @returns {boolean} Contains if the validation checks on selected attribute failed or not
         */
        function isInvalid(attrName) {
            if (vm.misc.currentTab == SYSTEM_SETTINGS_TYPE_CONST) {
                var isCostAttr = attrName.indexOf('cost_factor');
                if (isCostAttr < 0) {
                    vm.formObj.system[attrName].isValid = true;
                    var attrValue = vm.formObj.system[attrName].val;
                    if (attrName == 'routingSpeedFactor' && (attrValue < 0.1 || attrValue > 1)) {
                        vm.formObj.system[attrName].isValid = false;
                        return true;
                    }
                }
                return false;
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#isRequiredAttributeNotPresent 
         *
         * @param {string} attrName Contains the attribute name of the form on which the required check will be performed
         * @param {string} attrIndex Contains the attribute index in the controller object
         * @param {string} actionType Contains the action i.e edit mode or not
         * @param {string} editedPropertyName Contains the attribute name being edited
         *
         * @description
         * It checks if user has entered any data on required fields or not and shows related error message.
         *
         * @returns {boolean} Contains if the required checks on selected attribute passed successfully or not
         */
        function isRequiredAttributeNotPresent(attrName, attrIndex, actionType, editedPropertyName) {
            if (vm.misc.currentTab == SYSTEM_SETTINGS_TYPE_CONST) {
                vm.formObj.system.cost_factor.isValid = true;
                var isCostAttr = attrName.indexOf('cost_factor');

                if (isCostAttr < 0) {
                    vm.formObj.system[attrName].isValid = true;
                    var attrValue = vm.formObj.system[attrName].val;
                    if (!cmnSvc.isObjPresent(attrValue)) {
                        vm.formObj.system[attrName].isValid = false;
                        return true;
                    }
                } else {
                    var attrValue = vm.formObj.system.cost_factor.costValue[attrName.substring(12, attrName.length)].val;
                    if (!cmnSvc.isObjPresent(attrValue)) {
                        vm.formObj.system.cost_factor.isValid = false;
                        return true;
                    }
                }
                return false;
            } else if (vm.misc.currentTab == ALERT_SETTINGS_TYPE_CONST && vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].saveNewAlertBtnClicked && !isNaN(attrIndex) && actionType != 'edit') {
                if (!cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].contents[attrIndex].val) && !(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].name == 'jobDelay' && attrIndex == 0)) {
                    return true;
                }
            } else if (vm.misc.currentTab == ALERT_SETTINGS_TYPE_CONST && actionType == 'edit' && !isNaN(attrIndex)) {
                if (!!vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].savedContents[attrIndex].saveUpdateAlertBtnClicked) {
                    for (var key in vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].savedContents[attrIndex]) {
                        if (vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].savedContents[attrIndex].hasOwnProperty(key) && key == editedPropertyName && !(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].name == 'jobDelay' && key == 'jobType')) {
                            if (!cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].savedContents[attrIndex][key])) {
                                return true;
                            }
                        }
                    }
                }
            }
            return false;
        }

        function isInvalidTimeFormat(attrName, attrIndex, actionType, editedPropertyName) {
            //TODO: FOR FUTURE REF IF WE USE TIMEPERIOD
            if (vm.misc.currentTab == ALERT_SETTINGS_TYPE_CONST && vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].saveNewAlertBtnClicked && !isNaN(attrIndex)) {
                if (attrName == 'overSpeeding' && attrIndex == 2) {
                    if (cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].contents[attrIndex].startTime) || cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].contents[attrIndex].endTime)) {
                        return !cmnSvc.validateDateTimeFormat(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].contents[attrIndex].startTime, 'HH:mm') || !cmnSvc.validateDateTimeFormat(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].contents[attrIndex].endTime, 'HH:mm');
                    }
                }
            } else if (vm.misc.currentTab == ALERT_SETTINGS_TYPE_CONST && actionType == 'edit' && !isNaN(attrIndex)) {
                if (attrName == 'overSpeeding' && !!vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].savedContents[attrIndex].saveUpdateAlertBtnClicked) {
                    //HERE WE NEED TO HAVE REF OF START/END IN SAVED_CONTENT OBJECT AND WE CAN DIRECTLY COMPARE THIS

                    /*for (var key in vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].savedContents[attrIndex]) {
                        if (vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].savedContents[attrIndex].hasOwnProperty(key) && key == editedPropertyName) {
                            if (!cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].savedContents[attrIndex][key])) {
                                return true;
                            }
                        }
                    }*/
                }
            }
        }

        function isInvalidTimeRange(attrName, attrIndex, actionType, editedPropertyName) {
            //TODO: FOR FUTURE REF IF WE USE TIMEPERIOD
            if (vm.misc.currentTab == ALERT_SETTINGS_TYPE_CONST && vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].saveNewAlertBtnClicked && !isNaN(attrIndex)) {
                if (attrName == 'overSpeeding' && attrIndex == 2) {
                    if (cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].contents[attrIndex].startTime) && cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].contents[attrIndex].endTime)) {
                        return !cmnSvc.validateTimeRange(vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].contents[attrIndex].startTime, vm.formObj[ALERT_SETTINGS_TYPE_CONST][attrName].contents[attrIndex].endTime);
                    }
                }
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#isErrorInValidation 
         *
         * @description
         * It checks if all the attributes are properly filled or not, on basis of the result it activates the Submit button or else it disables it.
         *
         * @returns {boolean} Contains if all the attributes are valid or not
         */
        function isErrorInValidation() {
            var isError = false;
            if (vm.misc.currentTab == SYSTEM_SETTINGS_TYPE_CONST) {
                for (var key in vm.formObj.system) {
                    if (vm.formObj.system.hasOwnProperty(key)) {
                        if (key == 'cost_factor') {
                            if (!cmnSvc.isObjPresent(vm.formObj.system[key].costValue.fixedCost.val) || !cmnSvc.isObjPresent(vm.formObj.system[key].costValue.transportTimeCost.val) ||
                                !cmnSvc.isObjPresent(vm.formObj.system[key].costValue.distanceCost.val) || !cmnSvc.isObjPresent(vm.formObj.system[key].costValue.waitingTimeCost.val) ||
                                !cmnSvc.isObjPresent(vm.formObj.system[key].costValue.serviceTimeCost.val)) {
                                isError = true;;
                            }
                        } else if (key == 'createJobFromJobTemplate') {
                            // Skip for form validation for job template toggle, as it's value is being set from the toggle action.
                            isError = false;
                        } else if (!cmnSvc.isObjPresent(vm.formObj.system[key].val)) {
                            isError = true;
                        } else if (key == 'routingSpeedFactor' && vm.formObj.system[key].val < 0.1) {
                            isError = true;
                        }
                    }
                }
            }
            return isError;
        }

        /**
         * @ngdoc method  
         * @name settingsController#editForm 
         *
         * @description
         * It enables the editability of the form fields.
         */
        function editForm() {
            vm.isEditAllowed = true;
        }

        /**
         * @ngdoc method  
         * @name settingsController#cancelEdit 
         *
         * @description
         * Resets the editability of the settings form fields and any changes made by user.
         */
        function cancelEdit() {
            vm.isEditAllowed = false;
            resetValues();
        }

        /**
         * @ngdoc method  
         * @name settingsController#saveForm 
         *
         * @description
         * Updates the existing Settings details with the new changes provided by the user.
         */
        function saveForm() {
            if (vm.misc.currentTab == SYSTEM_SETTINGS_TYPE_CONST) {
                var systemSettingsData = {};
                if (cmnSvc.isObjPresent(vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].iterationsLimit.val)) {
                    systemSettingsData['iterations_limit'] = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].iterationsLimit.val;
                }

                if (cmnSvc.isObjPresent(vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].jobArrivalGeofenceDistance.val)) {
                    systemSettingsData['job_arrival_geofence_distance'] = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].jobArrivalGeofenceDistance.val;
                }

                if (cmnSvc.isObjPresent(vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].routingMode.val)) {
                    systemSettingsData['routing_mode'] = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].routingMode.val;
                }

                if (cmnSvc.isObjPresent(vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].routingSpeedFactor.val)) {
                    systemSettingsData['routing_speed_factor'] = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].routingSpeedFactor.val;
                }

                if (cmnSvc.isObjPresent(vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].cost_factor.costValue.fixedCost.val)) {
                    systemSettingsData['fixed_cost'] = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].cost_factor.costValue.fixedCost.val;
                }

                if (cmnSvc.isObjPresent(vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].cost_factor.costValue.transportTimeCost.val)) {
                    systemSettingsData['transport_time_cost'] = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].cost_factor.costValue.transportTimeCost.val;
                }

                if (cmnSvc.isObjPresent(vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].cost_factor.costValue.distanceCost.val)) {
                    systemSettingsData['distance_cost'] = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].cost_factor.costValue.distanceCost.val;
                }

                if (cmnSvc.isObjPresent(vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].cost_factor.costValue.waitingTimeCost.val)) {
                    systemSettingsData['waiting_time_cost'] = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].cost_factor.costValue.waitingTimeCost.val;
                }

                if (cmnSvc.isObjPresent(vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].cost_factor.costValue.serviceTimeCost.val)) {
                    systemSettingsData['service_time_cost'] = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].cost_factor.costValue.serviceTimeCost.val;
                }

                // If the value of the createJob template is either true/false, then add the value to the system settings to call the api to update the data.
                if (vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].createJobFromJobTemplate.val == false ||  vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].createJobFromJobTemplate.val == true ) {
                    systemSettingsData['create_job_from_job_template'] = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].createJobFromJobTemplate.val;
                }

                cmnSvc.loadingMode(true);
                svc.updateSystemSettingsSvc(systemSettingsData, vm.misc[SYSTEM_SETTINGS_TYPE_CONST].id).then(function (rs) {
                    cmnSvc.loadingMode(false);
                    vm.isEditAllowed = false;

                    //Updates ref of controller object
                    vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['iterationsLimit'] = systemSettingsData.iterations_limit;
                    vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['jobArrivalGeofenceDistance'] = systemSettingsData.job_arrival_geofence_distance;
                    vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['routingMode'] = systemSettingsData.routing_mode;
                    vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['routingSpeedFactor'] = systemSettingsData.routing_speed_factor;
                    vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['fixedCost'] = systemSettingsData.fixed_cost;
                    vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['transportTimeCost'] = systemSettingsData.transport_time_cost;
                    vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['distanceCost'] = systemSettingsData.distance_cost;
                    vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['waitingTimeCost'] = systemSettingsData.waiting_time_cost;
                    vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['serviceTimeCost'] = systemSettingsData.service_time_cost;

                    var dataObj = {
                        msgList: ['Congratulations!', currentLangObj.SETTINGS.NOTIFICATION.SYSTEM_SETTINGS_UPDATE_SUCCESS_MSG]
                    };
                    cmnSvc.openModal('success', undefined, dataObj);
                }, function (err) {
                    cmnSvc.loadingMode(false);
                    resetValues();
                    cmnSvc.processErrorAndShowModal(err);
                });
            } else if (vm.misc.currentTab == PERMISSION_SETTINGS_TYPE_CONST) {
                var permissionSettingsObj = {};
                vm.formObj[PERMISSION_SETTINGS_TYPE_CONST].forEach(function (elem, resourceIndex) {
                    permissionSettingsObj[elem.roleId] = [];
                    elem.permissions.forEach(function (resourceElement, resourcePermissionIndex) {
                        resourceElement.resourcePermissions.forEach(function (permissionElement, permissionIndex) {
                            if (permissionElement.enabled != vm.misc[PERMISSION_SETTINGS_TYPE_CONST][resourceIndex].permissions[resourcePermissionIndex].resourcePermissions[permissionIndex].enabled) {
                                //Changed values are added in the object
                                permissionSettingsObj[elem.roleId].push({
                                    label_name: permissionElement.label,
                                    enabled: permissionElement.enabled
                                });
                            }
                        });
                    });
                });

                if (!isChanged(permissionSettingsObj)) {
                    vm.isEditAllowed = false;
                    return;
                }

                cmnSvc.loadingMode(true);
                svc.updatePermissionSettingsSvc(permissionSettingsObj).then(function (rs) {
                    cmnSvc.loadingMode(false);
                    vm.misc[PERMISSION_SETTINGS_TYPE_CONST] = '';
                    vm.misc[PERMISSION_SETTINGS_TYPE_CONST] = angular.copy(vm.formObj[PERMISSION_SETTINGS_TYPE_CONST]);
                    vm.isEditAllowed = false;
                    //The success msg will come via Push notification. Keeping the following section for ref
                    /*var dataObj = {
                        msgList: ['Congratulations!', currentLangObj.SETTINGS.NOTIFICATION.PERMISSION_SETTINGS_UPDATE_SUCCESS_MSG]
                    };
                    cmnSvc.openModal('success', undefined, dataObj);*/
                }, function (err) {
                    cmnSvc.loadingMode(false);
                    resetValues();
                    cmnSvc.processErrorAndShowModal(err);
                });
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#addNewRule 
         *
         * @param {string} alertType Contains the attribute name used in formObj
         *
         * @description
         * It enables the add new rule section view and resets any existing data in the section.
         */
        function addNewRule(alertType) {
            vm.formObj.alerts[alertType].isNewSectionVisible = !vm.formObj.alerts[alertType].isNewSectionVisible;
            vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].saveNewAlertBtnClicked = false;
            for (var objIndex in vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents) {
                vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[objIndex].val = '';
                if (alertType == 'outOfRange' && objIndex == 1) {
                    //Resets conditional assets dropdown
                    vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[objIndex].options = '';
                }
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#toggleState 
         *
         * @param {string} alertType Contains the attribute name used in formObj
         *
         * @description
         * It shows a confirmation modal to the user, to confirm if the state of the alert button to be toggled.
         */
        function toggleState(alertType) {
            var requestObj = {};
            var alertObj = {};

            if (!!alertType) {
                // When alertType is create jobs from templates then only just toggle the current value and update the form object with current value
                // Else toggle and call the API to update the value. 
                if (alertType == 'createJobFromJobTemplate') {
                    //If current toggle state is true then upon click user wants to turn OFF the rule
                    var toggleStateMessage = vm.formObj.system[alertType].val ? false : true;
                    vm.formObj.system[alertType].val = toggleStateMessage;
                } else {                
                    //If current toggle state is true then upon click user wants to turn OFF the rule
                    var toggleStateMessage = vm.formObj.alerts[alertType].val.value ? 'OFF' : 'ON';
                    var dataObj = {
                        icon: 'icon-alert',
                        iconClass: 'changeModeIcon',
                        msgList: [currentLangObj.SETTINGS.NOTIFICATION.TOGGLE_STATE_MESSAGE + toggleStateMessage + ' the alert rule?'],
                        btnList: [
                            {
                                icon: 'icon-circle-with-cross',
                                label: currentLangObj.COMMON.ACTIONS.NO,
                                class: 'btn btnSecondary',
                                fn: function () {
                                    toggleStateModal.deactivate();
                                    $timeout(function () {
                                        toggleStateModal.destroy();
                                    }, 60);
                                }
                            },
                            {
                                icon: 'icon-circle-with-tick',
                                label: currentLangObj.COMMON.ACTIONS.YES,
                                class: 'btn btnPrimary',
                                fn: function () {
                                    toggleStateModal.deactivate();
                                    $timeout(function () {
                                        toggleStateModal.destroy();
                                    }, 60);

                                    var alertId = vm.formObj.alerts[alertType].val.id;
                                    vm.formObj.alerts[alertType].val.value = !vm.formObj.alerts[alertType].val.value;
                                    if (alertType == 'engineStatus') {
                                        requestObj.rule = {
                                            "rule_type": "engine_on",
                                            is_active: vm.formObj.alerts[alertType].val.value
                                        }
                                    } else {
                                        alertObj = {
                                            is_active: vm.formObj.alerts[alertType].val.value
                                        }
                                        requestObj.rule = alertObj;
                                    }

                                    cmnSvc.loadingMode(true);
                                    svc.updateAlertSvc(requestObj, alertId).then(function (rs) {
                                        cmnSvc.loadingMode(false);

                                        var modalObj = {
                                            msgList: ['Congratulations!', 'Alert Rule #' + rs.data + ' updated successfully']
                                        };
                                        cmnSvc.openModal('success', undefined, modalObj);
                                    }, function (err) {
                                        cmnSvc.loadingMode(false);
                                        cmnSvc.processErrorAndShowModal(err);
                                    });
                                }
                            }
                        ]
                    };
                    var toggleStateModal = cmnSvc.openModal('confirmation', dataObj);
                }
            }

        }

        /**
         * @ngdoc method  
         * @name settingsController#selectionChange 
         *
         * @param {string} objType Contains the alert rule type
         * @param {string} dropdownValue Contains the dropdown value
         *
         * @description
         * It updates the related dropdown value when a particular dropdown value of an `objType`(e.g- outOfRange) gets changed.
         */
        function selectionChange(objType, dropdownValue) {
            if (objType == 'outOfRange') {
                if (dropdownValue == 0) { //MEV
                    vm.formObj.alerts.outOfRange.contents[1].options = vm.mevArray;
                } else if (dropdownValue == 1) { //EHT
                    vm.formObj.alerts.outOfRange.contents[1].options = vm.ehtArray;
                }
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#assetTypeChangeInUpdate 
         *
         * @param {string} objType Contains the alert rule type
         * @param {string} recordIndex Contains the index in the object
         * @param {string} dropdownValue Contains the dropdown value
         *
         * @description
         * It updates the related dropdown value when a particular dropdown value of an `objType`(e.g- outOfRange) gets changed in update mode.
         */
        function assetTypeChangeInUpdate(objType, recordIndex, dropdownValue) {
            if (objType == 'outOfRange') {
                if (dropdownValue == 0) { //MEV
                    vm.formObj[ALERT_SETTINGS_TYPE_CONST][objType].savedContents[recordIndex].options = vm.mevArray;
                    vm.formObj[ALERT_SETTINGS_TYPE_CONST][objType].savedContents[recordIndex].selectedAsset = [];
                } else if (dropdownValue == 1) { //EHT
                    vm.formObj[ALERT_SETTINGS_TYPE_CONST][objType].savedContents[recordIndex].options = vm.ehtArray;
                    vm.formObj[ALERT_SETTINGS_TYPE_CONST][objType].savedContents[recordIndex].selectedAsset = [];
                }
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#editAlert 
         *
         * @param {string} alertType Contains the alert type
         * @param {string} alertIndex Contains the index in the object
         *
         * @description
         * It enables the edit view of existing array of alert rules.
         */
        function editAlert(alertType, alertIndex) {
            vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].isDisabled = false;
            vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].isEditable = true;
            vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].saveUpdateAlertBtnClicked = false;
        }

        /**
         * @ngdoc method  
         * @name settingsController#deleteAlert 
         *
         * @param {string} alertType Contains the alert type
         * @param {string} alertIndex Contains the index in the object
         *
         * @description
         * It shows a confirmation modal to the user, to confirm alert deletion.
         */
        function deleteAlert(alertType, alertIndex) {
            if (!!alertType && !isNaN(alertIndex)) {
                var dataObj = {
                    icon: 'icon-alert',
                    iconClass: 'changeModeIcon',
                    msgList: [currentLangObj.SETTINGS.NOTIFICATION.SAVE_CONFIRMATION_MSG],
                    btnList: [
                        {
                            icon: 'icon-circle-with-cross',
                            label: currentLangObj.COMMON.ACTIONS.NO,
                            class: 'btn btnSecondary',
                            fn: function () {
                                deleteAlertModal.deactivate();
                                $timeout(function () {
                                    deleteAlertModal.destroy();
                                }, 60);
                            }
                        },
                        {
                            icon: 'icon-circle-with-tick',
                            label: currentLangObj.COMMON.ACTIONS.YES,
                            class: 'btn btnPrimary',
                            fn: function () {
                                deleteAlertModal.deactivate();
                                $timeout(function () {
                                    deleteAlertModal.destroy();
                                }, 60);
                                var alertId = vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].id;
                                cmnSvc.loadingMode(true);
                                svc.deleteAlertSvc(alertId).then(function (rs) {
                                    cmnSvc.loadingMode(false);
                                    vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents.splice(alertIndex, 1);
                                    vm.misc[ALERT_SETTINGS_TYPE_CONST][alertType].splice(alertIndex, 1);

                                    if (vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents.length == 0) {
                                        vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents = [];
                                    }
                                    var modalObj = {
                                        msgList: ['Congratulations!', 'Alert Rule #' + rs.data + ' deleted successfully']
                                    };
                                    cmnSvc.openModal('success', undefined, modalObj);
                                }, function (err) {
                                    cmnSvc.loadingMode(false);
                                    cmnSvc.processErrorAndShowModal(err);
                                });
                            }
                        }
                    ]
                };
                var deleteAlertModal = cmnSvc.openModal('confirmation', dataObj);
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#deactivateAlert 
         *
         * @param {string} alertType Contains the alert type
         * @param {string} alertIndex Contains the index in the object
         *
         * @description
         * It shows a confirmation modal to the user, to confirm alert deactivation.
         */
        function deactivateAlert(alertType, alertIndex) {
            var alertObj = {};
            var requestObj = {};
            if (!!alertType && !isNaN(alertIndex)) {
                var dataObj = {
                    icon: 'icon-alert',
                    iconClass: 'changeModeIcon',
                    msgList: [currentLangObj.SETTINGS.NOTIFICATION.SAVE_CONFIRMATION_MSG],
                    btnList: [
                        {
                            icon: 'icon-circle-with-cross',
                            label: currentLangObj.COMMON.ACTIONS.NO,
                            class: 'btn btnSecondary',
                            fn: function () {
                                deactivateAlertModal.deactivate();
                                $timeout(function () {
                                    deactivateAlertModal.destroy();
                                }, 60);
                            }
                        },
                        {
                            icon: 'icon-circle-with-tick',
                            label: currentLangObj.COMMON.ACTIONS.YES,
                            class: 'btn btnPrimary',
                            fn: function () {
                                deactivateAlertModal.deactivate();
                                $timeout(function () {
                                    deactivateAlertModal.destroy();
                                }, 60);
                                var alertId = vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].id;
                                vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].isActive = false;
                                alertObj = {
                                    is_active: false
                                }
                                cmnSvc.loadingMode(true);
                                requestObj.rule = alertObj;
                                svc.updateAlertSvc(requestObj, alertId).then(function (rs) {
                                    cmnSvc.loadingMode(false);

                                    var modalObj = {
                                        msgList: ['Congratulations!', 'Alert Rule #' + rs.data + ' deactivated successfully']
                                    };
                                    cmnSvc.openModal('success', undefined, modalObj);
                                }, function (err) {
                                    cmnSvc.loadingMode(false);
                                    cmnSvc.processErrorAndShowModal(err);
                                });
                            }
                        }
                    ]
                };
                var deactivateAlertModal = cmnSvc.openModal('confirmation', dataObj);
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#activateAlert 
         *
         * @param {string} alertType Contains the alert type
         * @param {string} alertIndex Contains the index in the object
         *
         * @description
         * It shows a confirmation modal to the user, to confirm alert activation when alert is deactivated already.
         */
        function activateAlert(alertType, alertIndex) {
            var alertObj = {};
            var requestObj = {};
            if (!!alertType && !isNaN(alertIndex)) {
                var dataObj = {
                    icon: 'icon-alert',
                    iconClass: 'changeModeIcon',
                    msgList: [currentLangObj.SETTINGS.NOTIFICATION.SAVE_CONFIRMATION_MSG],
                    btnList: [
                        {
                            icon: 'icon-circle-with-cross',
                            label: currentLangObj.COMMON.ACTIONS.NO,
                            class: 'btn btnSecondary',
                            fn: function () {
                                activateAlertModal.deactivate();
                                $timeout(function () {
                                    activateAlertModal.destroy();
                                }, 60);
                            }
                        },
                        {
                            icon: 'icon-circle-with-tick',
                            label: currentLangObj.COMMON.ACTIONS.YES,
                            class: 'btn btnPrimary',
                            fn: function () {
                                activateAlertModal.deactivate();
                                $timeout(function () {
                                    activateAlertModal.destroy();
                                }, 60);
                                var alertId = vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].id;
                                vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].isActive = true;
                                alertObj = {
                                    is_active: true
                                }
                                cmnSvc.loadingMode(true);
                                requestObj.rule = alertObj;
                                svc.updateAlertSvc(requestObj, alertId).then(function (rs) {
                                    cmnSvc.loadingMode(false);

                                    var modalObj = {
                                        msgList: ['Congratulations!', 'Alert Rule #' + rs.data + ' activated successfully']
                                    };
                                    cmnSvc.openModal('success', undefined, modalObj);
                                }, function (err) {
                                    cmnSvc.loadingMode(false);
                                    cmnSvc.processErrorAndShowModal(err);
                                });
                            }
                        }
                    ]
                };
                var activateAlertModal = cmnSvc.openModal('confirmation', dataObj);
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#updateAlert 
         *
         * @param {string} alertType Contains the alert type
         * @param {string} alertIndex Contains the index in the object
         *
         * @description
         * It updates an existing alert.
         */
        function updateAlert(alertType, alertIndex) {
            var requestObj = {};
            var alertObj = {},
                hasNoError = true;
            var ignoreKeys = ["isActive", "forMev", "forEht"]
            vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].saveUpdateAlertBtnClicked = true;
            for (var key in vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex]) {
                if (vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].hasOwnProperty(key) && key != 'isDisabled' && key != 'isEditable' && key != 'isAll' && key != 'isActive' && key != 'assets' && key != 'jobType' && key != 'jobTypeName') {
                    if (alertType == 'outOfRange' && ((key == 'ehts' || key == 'mevs') && cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex]['selectedAsset']))) {
                        hasNoError = true;
                    } else if (ignoreKeys.indexOf(key) == -1 && !cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex][key])) {
                        hasNoError = false;
                    }
                }
            }
            if (hasNoError) {
                var dataObj = {
                    icon: 'icon-alert',
                    iconClass: 'changeModeIcon',
                    msgList: [currentLangObj.SETTINGS.NOTIFICATION.SAVE_CONFIRMATION_MSG],
                    btnList: [
                        {
                            icon: 'icon-circle-with-cross',
                            label: currentLangObj.COMMON.ACTIONS.NO,
                            class: 'btn btnSecondary',
                            fn: function () {
                                updateAlertModal.deactivate();
                                $timeout(function () {
                                    updateAlertModal.destroy();
                                }, 60);
                            }
                        },
                        {
                            icon: 'icon-circle-with-tick',
                            label: currentLangObj.COMMON.ACTIONS.YES,
                            class: 'btn btnPrimary',
                            fn: function () {
                                updateAlertModal.deactivate();
                                $timeout(function () {
                                    updateAlertModal.destroy();
                                }, 60);

                                var alertId = vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].id;
                                if (alertType == "overSpeeding") {
                                    alertObj = {
                                        rule_type: "over_speeding",
                                        is_active: true,
                                        for_mev: true,
                                        is_all: false,
                                        mev_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].mevs,
                                        speed_limit: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].value,
                                        speed_duration: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].delayDuration
                                    };

                                    if (isSelectAllOptnSelected(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].mevs)) {
                                        alertObj['is_all'] = true;
                                        alertObj['mev_ids'] = [];
                                    }
                                } else if (alertType == "idling") {
                                    alertObj = {
                                        rule_type: "idling",
                                        is_active: true,
                                        for_mev: true,
                                        is_all: false,
                                        mev_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].mevs,
                                        idling_duration: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].value
                                    };

                                    if (isSelectAllOptnSelected(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].mevs)) {
                                        alertObj['is_all'] = true;
                                        alertObj['mev_ids'] = [];
                                    }
                                } else if (alertType == "preventiveMaintenance") {
                                    alertObj = {
                                        rule_type: "maintenance",
                                        is_active: true,
                                        for_mev: true,
                                        is_all: false,
                                        mev_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].mevs,
                                        maintenance_mileage: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].value
                                    };

                                    if (isSelectAllOptnSelected(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].mevs)) {
                                        alertObj['is_all'] = true;
                                        alertObj['mev_ids'] = [];
                                    }
                                } else if (alertType == "outOfRange") {
                                    alertObj = {
                                        rule_type: "out_of_range",
                                        is_active: true,
                                        for_mev: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].allType == 0,
                                        for_eht: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].allType == 1,
                                        is_all: false,
                                        mev_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].allType == 0 ? vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].selectedAsset : [], //If selected attrb is MEV
                                        eht_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].allType == 1 ? vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].selectedAsset : [], //If selected attrb is EHT
                                        out_of_range_duration: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].value
                                    };

                                    if (isSelectAllOptnSelected(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].selectedAsset)) {
                                        alertObj['is_all'] = true;
                                        alertObj['mev_ids'] = [];
                                        alertObj['eht_ids'] = [];
                                    }
                                } else if (alertType == "jobDelay") {
                                    alertObj = {
                                        rule_type: "job_delay",
                                        is_active: true,
                                        for_mev: true,
                                        is_all: false,
                                        job_delay_job_type_id: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].jobType,
                                        mev_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].mevs,
                                        job_delay_geo_fence: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].geofence,
                                        job_delay_duration: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].time
                                    };

                                    if (isSelectAllOptnSelected(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].mevs)) {
                                        alertObj['is_all'] = true;
                                        alertObj['mev_ids'] = [];
                                    }
                                }
                                cmnSvc.loadingMode(true);
                                requestObj.rule = alertObj;
                                svc.updateAlertSvc(requestObj, alertId).then(function (rs) {
                                    cmnSvc.loadingMode(false);
                                    vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].saveUpdateAlertBtnClicked = false;
                                    vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].isDisabled = true;
                                    vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].isEditable = false;

                                    if (alertType == "outOfRange" && alertObj.for_eht && !alertObj.is_all) {
                                        vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].assets = getAssetsNames(vm.ehtArray, alertObj.eht_ids);
                                    } else if (!alertObj.is_all) {
                                        vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].assets = getAssetsNames(vm.mevArray, alertObj.mev_ids);
                                    } else if (alertObj.is_all) {
                                        vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].assets = 'All';
                                    }

                                    if (alertType == "jobDelay") {
                                        vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].jobTypeName = getJobTypeName(alertObj.job_delay_job_type_id);
                                    }

                                    vm.misc[ALERT_SETTINGS_TYPE_CONST][alertType][alertIndex] = vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex];

                                    var modalObj = {
                                        msgList: ['Congratulations!', 'Alert Rule #' + rs.data + ' updated successfully']
                                    };
                                    cmnSvc.openModal('success', undefined, modalObj);
                                }, function (err) {
                                    cmnSvc.loadingMode(false);
                                    cmnSvc.processErrorAndShowModal(err);
                                });
                            }
                        }
                    ]
                };
                var updateAlertModal = cmnSvc.openModal('confirmation', dataObj);
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#cancelEditAlert 
         *
         * @param {string} alertType Contains the alert type
         * @param {string} alertIndex Contains the index in the object
         *
         * @description
         * It closes the editable view of already existing alerts.
         */
        function cancelEditAlert(alertType, alertIndex) {
            if (!!alertType && !isNaN(alertIndex)) {
                vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].isDisabled = true;
                vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].isEditable = false;
                vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].saveUpdateAlertBtnClicked = false;

                for (var keyOfExistingObject in vm.misc[ALERT_SETTINGS_TYPE_CONST][alertType][alertIndex]) {
                    for (var keyOfEditedObject in vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex]) {
                        if (keyOfEditedObject == keyOfExistingObject && vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex].hasOwnProperty(keyOfExistingObject)) {
                            var alertValue = angular.copy(vm.misc[ALERT_SETTINGS_TYPE_CONST][alertType][alertIndex][keyOfEditedObject]);
                            vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents[alertIndex][keyOfEditedObject] = alertValue;
                        }
                    }
                }
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#saveNewAlert 
         *
         * @param {string} alertType Contains the alert type
         *
         * @description
         * It saves newly created alert.
         */
        function saveNewAlert(alertType) {
            var requestObj = {};
            var alertObj = {},
                hasNoError = true;
            vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].saveNewAlertBtnClicked = true;
            for (var objIndex in vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents) {
                if (!cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[objIndex].val) && !(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].name == 'jobDelay' && objIndex == 0)) {
                    hasNoError = false;
                }
            }
            if (hasNoError) {
                if (alertType == "overSpeeding") {
                    alertObj = {
                        rule_type: "over_speeding",
                        is_active: true,
                        for_mev: true,
                        is_all: false,
                        mev_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val,
                        speed_limit: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[1].val,
                        speed_duration: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[2].val
                    };

                    if (isSelectAllOptnSelected(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val)) {
                        alertObj['is_all'] = true;
                        alertObj['mev_ids'] = [];
                    }
                } else if (alertType == "idling") {
                    alertObj = {
                        rule_type: "idling",
                        is_active: true,
                        for_mev: true,
                        is_all: false,
                        mev_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val,
                        idling_duration: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[1].val
                    };

                    if (isSelectAllOptnSelected(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val)) {
                        alertObj['is_all'] = true;
                        alertObj['mev_ids'] = [];
                    }
                } else if (alertType == "preventiveMaintenance") {
                    alertObj = {
                        rule_type: "maintenance",
                        is_active: true,
                        for_mev: true,
                        is_all: false,
                        mev_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val,
                        maintenance_mileage: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[1].val
                    };

                    if (isSelectAllOptnSelected(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val)) {
                        alertObj['is_all'] = true;
                        alertObj['mev_ids'] = [];
                    }
                } else if (alertType == "outOfRange") {
                    alertObj = {
                        rule_type: "out_of_range",
                        is_active: true,
                        for_mev: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val == 0,
                        for_eht: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val == 1,
                        is_all: false,
                        mev_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val == 0 ? vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[1].val : [],
                        eht_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val == 1 ? vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[1].val : [],
                        out_of_range_duration: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[2].val
                    };

                    if (isSelectAllOptnSelected(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[1].val)) {
                        alertObj['is_all'] = true;
                        alertObj['mev_ids'] = [];
                        alertObj['eht_ids'] = [];
                    }
                } else if (alertType == "jobDelay") {
                    alertObj = {
                        rule_type: "job_delay",
                        is_active: true,
                        for_mev: true,
                        is_all: false,
                        job_delay_job_type_id: cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val) ? vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[0].val : null,
                        mev_ids: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[1].val,
                        job_delay_geo_fence: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[2].val,
                        job_delay_duration: vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[3].val
                    };

                    if (isSelectAllOptnSelected(vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].contents[1].val)) {
                        alertObj['is_all'] = true;
                        alertObj['mev_ids'] = [];
                    }
                }
                cmnSvc.loadingMode(true);
                requestObj.rule = alertObj;
                svc.createAlertSvc(requestObj).then(function (rs) {
                    cmnSvc.loadingMode(false);
                    //Add the newly added rule in existing set of rules
                    var newAlertObj = {
                        id: rs.data,
                        isActive: true,
                        isAll: false,
                        isDisabled: true,
                        isEditable: false,
                        value: alertObj.speed_limit || alertObj.idling_duration || alertObj.maintenance_mileage || alertObj.out_of_range_duration
                    };

                    if (!!alertObj.mev_ids) {
                        if (alertObj.is_all) {
                            newAlertObj['isAll'] = true;
                            newAlertObj['mevs'] = [selectAllOption.id];
                            newAlertObj['assets'] = 'All';
                        } else {
                            newAlertObj['mevs'] = alertObj.mev_ids;
                            newAlertObj['assets'] = getAssetsNames(vm.mevArray, alertObj.mev_ids);
                        }
                    }

                    if (!!alertObj.eht_ids) {
                        if (alertObj.is_all) {
                            newAlertObj['isAll'] = true;
                            newAlertObj['ehts'] = [selectAllOption.id];
                            newAlertObj['assets'] = 'All';
                        } else {
                            newAlertObj['ehts'] = alertObj.eht_ids;
                            newAlertObj['assets'] = getAssetsNames(vm.ehtArray, alertObj.eht_ids);
                        }
                    }

                    if (!!alertObj.job_delay_geo_fence) {
                        newAlertObj['geofence'] = alertObj.job_delay_geo_fence;
                    }

                    if (!!alertObj.job_delay_duration) {
                        newAlertObj['time'] = alertObj.job_delay_duration;
                    }

                    if (!!alertObj.speed_duration) {
                        newAlertObj['delayDuration'] = alertObj.speed_duration;
                    }

                    if (alertType == "outOfRange") {
                        if (alertObj.is_all) {
                            newAlertObj['isAll'] = true;
                            newAlertObj['selectedAsset'] = [selectAllOption.id];
                            newAlertObj['assets'] = 'All';
                            newAlertObj['allType'] = alertObj.for_mev ? 0 : 1;
                            newAlertObj['assetType'] = vm.assetTypeArray;
                            newAlertObj['options'] = alertObj.for_mev ? vm.mevArray : vm.ehtArray;
                        } else {
                            newAlertObj['allType'] = alertObj.for_mev ? 0 : 1;
                            newAlertObj['assetType'] = vm.assetTypeArray;
                            newAlertObj['options'] = alertObj.for_mev ? vm.mevArray : vm.ehtArray;
                            newAlertObj['selectedAsset'] = alertObj.for_mev ? alertObj.mev_ids : alertObj.eht_ids;
                            newAlertObj['assets'] = alertObj.for_mev ? getAssetsNames(vm.mevArray, alertObj.mev_ids) : getAssetsNames(vm.ehtArray, alertObj.eht_ids);
                        }
                    }

                    if (alertType == "jobDelay") {
                        newAlertObj['jobType'] = alertObj.job_delay_job_type_id;
                        newAlertObj['jobTypeName'] = getJobTypeName(alertObj.job_delay_job_type_id);
                    }

                    var newAlertData = angular.copy(newAlertObj);
                    vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].savedContents.push(newAlertData);
                    vm.misc[ALERT_SETTINGS_TYPE_CONST][alertType].push(newAlertData);
                    populateSettingsInfo(ALERT_SETTINGS_TYPE_CONST);
                    cancelNewAlert(alertType);

                    var modalObj = {
                        msgList: ['Congratulations!', 'Alert Rule #' + rs.data + ' created successfully']
                    };
                    cmnSvc.openModal('success', undefined, modalObj);
                }, function (err) {
                    cmnSvc.loadingMode(false);
                    cmnSvc.processErrorAndShowModal(err);
                });
            }
        }

        /**
         * @ngdoc method  
         * @name settingsController#cancelEditAlert 
         *
         * @param {string} alertType Contains the alert type
         *
         * @description
         * It closes the editable view of new alerts section.
         */
        function cancelNewAlert(alertType) {
            vm.formObj.alerts[alertType].isNewSectionVisible = false;
            vm.formObj[ALERT_SETTINGS_TYPE_CONST][alertType].saveNewAlertBtnClicked = false;
        }
        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method  
         * @name settingsController#isSelectAllOptnSelected 
         *
         * @param {Array} list Contains the list of assets ids
         *
         * @description
         * Checks if the list contains select all assets option id.
         *
         * @returns {Boolean} Returns true if the list has select all option id else false.
         */
        function isSelectAllOptnSelected(list) {
            var index = list.findIndex(function (item) {
                return item == selectAllOption.id; //SelectAll option is selected
            });

            if (index < 0) {
                return false;
            } else {
                return true;
            }
        }

        /**
         * @private
         * @ngdoc method  
         * @name settingsController#resetValues 
         *
         * @description
         * Resets the form field values with pre-existing values.
         */
        function resetValues() {
            if (vm.misc.currentTab == SYSTEM_SETTINGS_TYPE_CONST) {
                populateSettingsInfo(SYSTEM_SETTINGS_TYPE_CONST);
            } else if (vm.misc.currentTab == PERMISSION_SETTINGS_TYPE_CONST) {
                populateSettingsInfo(PERMISSION_SETTINGS_TYPE_CONST);
            }
        }

        /**
         * @private
         * @ngdoc method  
         * @name settingsController#fetchSettingsDetails 
         *
         * @param {string} settingsType Contains the type of settings whose details needs to be fetched
         *
         * @description
         * Fetches the specified settings details from server and calls related method to update front-end object.
         */
        function fetchSettingsDetails(settingsType) {
            if (settingsType == SYSTEM_SETTINGS_TYPE_CONST) {
                cmnSvc.loadingMode(true);
                svc.getSettingsSvc(SYSTEM_SETTINGS_TYPE_CONST).then(function (rs) {
                    cmnSvc.loadingMode(false);
                    vm.misc[SYSTEM_SETTINGS_TYPE_CONST] = rs;
                    populateSettingsInfo(SYSTEM_SETTINGS_TYPE_CONST);
                }, function (err) {
                    cmnSvc.loadingMode(false);
                    var dataObj = {
                        msgList: [JSON.stringify(err.message)],
                        okBtn: function () {}
                    }
                    cmnSvc.openModal('error', undefined, dataObj);
                });
            } else if (settingsType == ALERT_SETTINGS_TYPE_CONST) {
                var assetPromiseList = getAssetsDetails();
                cmnSvc.loadingMode(true);
                cmnSvc.$q.all(assetPromiseList).then(function (rs) {
                    svc.getSettingsSvc(ALERT_SETTINGS_TYPE_CONST).then(function (rs) {
                        cmnSvc.loadingMode(false);
                        vm.misc[ALERT_SETTINGS_TYPE_CONST] = rs;
                        populateSettingsInfo(ALERT_SETTINGS_TYPE_CONST);
                    }, function (err) {
                        cmnSvc.loadingMode(false);
                        var dataObj = {
                            msgList: [JSON.stringify(err.message)],
                            okBtn: function () {}
                        }
                        cmnSvc.openModal('error', undefined, dataObj);
                    });
                });
            } else if (settingsType == PERMISSION_SETTINGS_TYPE_CONST) {
                cmnSvc.loadingMode(true);
                svc.getSettingsSvc(PERMISSION_SETTINGS_TYPE_CONST).then(function (rs) {
                    cmnSvc.loadingMode(false);
                    vm.misc[PERMISSION_SETTINGS_TYPE_CONST] = angular.copy(rs);
                    vm.formObj[PERMISSION_SETTINGS_TYPE_CONST] = rs;
                }, function (err) {
                    cmnSvc.loadingMode(false);
                    var dataObj = {
                        msgList: [JSON.stringify(err.message)],
                        okBtn: function () {}
                    }
                    cmnSvc.openModal('error', undefined, dataObj);
                });
            }
        }

        /**
         * @private
         * @ngdoc method  
         * @name settingsController#populateSettingsInfo 
         *
         * @param {string} settingsType Contains the type of settings whose details needs to be populated
         *
         * @description
         * Populates corresponding front end object with settings value.
         */
        function populateSettingsInfo(settingsType) {
            if (settingsType == SYSTEM_SETTINGS_TYPE_CONST) {
                for (var prop in vm.formObj[SYSTEM_SETTINGS_TYPE_CONST]) {
                    if (vm.formObj[SYSTEM_SETTINGS_TYPE_CONST].hasOwnProperty(prop)) {
                        var propertyName = vm.formObj[SYSTEM_SETTINGS_TYPE_CONST][prop].name;
                        if (prop == 'cost_factor') {
                            vm.formObj[SYSTEM_SETTINGS_TYPE_CONST][prop].costValue.fixedCost.val = cmnSvc.isObjPresent(vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['fixedCost']) ? vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['fixedCost'] : '';
                            vm.formObj[SYSTEM_SETTINGS_TYPE_CONST][prop].costValue.transportTimeCost.val = cmnSvc.isObjPresent(vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['transportTimeCost']) ? vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['transportTimeCost'] : '';
                            vm.formObj[SYSTEM_SETTINGS_TYPE_CONST][prop].costValue.distanceCost.val = cmnSvc.isObjPresent(vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['distanceCost']) ? vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['distanceCost'] : '';
                            vm.formObj[SYSTEM_SETTINGS_TYPE_CONST][prop].costValue.waitingTimeCost.val = cmnSvc.isObjPresent(vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['waitingTimeCost']) ? vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['waitingTimeCost'] : '';
                            vm.formObj[SYSTEM_SETTINGS_TYPE_CONST][prop].costValue.serviceTimeCost.val = cmnSvc.isObjPresent(vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['serviceTimeCost']) ? vm.misc[SYSTEM_SETTINGS_TYPE_CONST]['serviceTimeCost'] : '';
                        } else {
                            vm.formObj[SYSTEM_SETTINGS_TYPE_CONST][prop].val = cmnSvc.isObjPresent(vm.misc[SYSTEM_SETTINGS_TYPE_CONST][propertyName]) ? vm.misc[SYSTEM_SETTINGS_TYPE_CONST][propertyName] : '';
                        }
                    }
                }
            } else if (settingsType == ALERT_SETTINGS_TYPE_CONST) {
                for (var prop in vm.formObj[ALERT_SETTINGS_TYPE_CONST]) {
                    if (vm.formObj[ALERT_SETTINGS_TYPE_CONST].hasOwnProperty(prop)) {
                        var alertObj = [];
                        vm.formObj.alerts[prop].isNewSectionVisible = false;
                        if (prop == 'overSpeeding' || prop == 'idling' || prop == 'preventiveMaintenance' || prop == 'outOfRange' || prop == 'jobDelay') {
                            if (cmnSvc.isObjPresent(vm.misc[ALERT_SETTINGS_TYPE_CONST][prop])) {
                                if (cmnSvc.isObjPresent(vm.formObj[ALERT_SETTINGS_TYPE_CONST][prop].savedContents)) {
                                    alertObj = angular.copy(vm.formObj[ALERT_SETTINGS_TYPE_CONST][prop].savedContents);
                                } else {
                                    alertObj = angular.copy(vm.misc[ALERT_SETTINGS_TYPE_CONST][prop]);
                                }

                                for (var obj in alertObj) {
                                    alertObj[obj].isDisabled = true;
                                    alertObj[obj].isEditable = false;

                                    if (prop == 'jobDelay') {
                                        alertObj[obj].jobTypeName = getJobTypeName(alertObj[obj].jobType);
                                    }

                                    if (prop == 'outOfRange') {
                                        if (alertObj[obj].allType == 0) { //MEV
                                            alertObj[obj].assetType = vm.assetTypeArray;
                                            alertObj[obj].options = vm.mevArray;
                                            alertObj[obj].assets = getAssetsNames(vm.mevArray, alertObj[obj].selectedAsset);
                                        } else if (alertObj[obj].allType == 1) { //EHT
                                            alertObj[obj].assetType = vm.assetTypeArray;
                                            alertObj[obj].options = vm.ehtArray;
                                            alertObj[obj].assets = getAssetsNames(vm.ehtArray, alertObj[obj].selectedAsset);
                                        }
                                    } else {
                                        alertObj[obj].assets = getAssetsNames(vm.mevArray, alertObj[obj].mevs);
                                    }

                                    if (alertObj[obj].isAll) {
                                        alertObj[obj].assets = 'All';

                                        //check property existence
                                        if (alertObj[obj].hasOwnProperty('mevs')) {
                                            alertObj[obj].mevs = [selectAllOption.id];
                                        }

                                        if (alertObj[obj].hasOwnProperty('selectedAsset')) {
                                            alertObj[obj].selectedAsset = [selectAllOption.id];
                                        }
                                    }
                                }
                            }

                            vm.formObj[ALERT_SETTINGS_TYPE_CONST][prop].savedContents = alertObj;
                        } else {
                            vm.formObj[ALERT_SETTINGS_TYPE_CONST][prop].val = cmnSvc.isObjPresent(vm.misc[ALERT_SETTINGS_TYPE_CONST][prop]) ? vm.misc[ALERT_SETTINGS_TYPE_CONST][prop] : '';
                        }
                    }
                }
            } else if (settingsType == PERMISSION_SETTINGS_TYPE_CONST) {
                for (var prop in vm.formObj[PERMISSION_SETTINGS_TYPE_CONST]) {
                    if (vm.formObj[PERMISSION_SETTINGS_TYPE_CONST].hasOwnProperty(prop)) {
                        vm.formObj[PERMISSION_SETTINGS_TYPE_CONST][prop].permissions.forEach(function (elem, index) {
                            vm.formObj[PERMISSION_SETTINGS_TYPE_CONST][prop].permissions[index].resourcePermissions.forEach(function (permissionElem, permissionIndex) {
                                if (vm.formObj[PERMISSION_SETTINGS_TYPE_CONST][prop].permissions[index].resourcePermissions[permissionIndex].id == vm.misc[PERMISSION_SETTINGS_TYPE_CONST][prop].permissions[index].resourcePermissions[permissionIndex].id) {
                                    vm.formObj[PERMISSION_SETTINGS_TYPE_CONST][prop].permissions[index].resourcePermissions[permissionIndex].enabled = vm.misc[PERMISSION_SETTINGS_TYPE_CONST][prop].permissions[index].resourcePermissions[permissionIndex].enabled;
                                }
                            });
                        });
                    }
                }
            }
        }

        /**
         * @private
         * @ngdoc method  
         * @name settingsController#getAssetsNames 
         *
         * @param {Array} assetList Contains the list of assets e.g mevs , ehts
         * @param {Array} selectedAssetsList Contains the selected list of assets ids in a rule
         *
         * @description
         * Populates the name from selected list of assets
         *
         * @returns {String} Returns populated list of asset names
         */
        function getAssetsNames(assetList, selectedAssetsList) {
            var assetNameList = [];
            for (var assetId in selectedAssetsList) {
                for (var assetObj in assetList) {
                    if (assetList[assetObj].id == selectedAssetsList[assetId]) {
                        assetNameList.push(assetList[assetObj].name);
                    }
                }
            }
            return assetNameList.join(', ');
        }

        /**
         * @private
         * @ngdoc method  
         * @name settingsController#getJobTypeName 
         *
         * @param {Integer} selectedJobTypeId Contains the id of selected job type id
         *
         * @description
         * Parses the selected job type name from the id
         *
         * @returns {String} Returns name of the job type
         */
        function getJobTypeName(selectedJobTypeId) {
            if (cmnSvc.isObjPresent(selectedJobTypeId)) {
                var index = jobTypeArray.findIndex(function (x) {
                    return x.id == selectedJobTypeId;
                });
                return jobTypeArray[index].name;
            } else {
                return '';
            }
        }

        /**
         * @private
         * @ngdoc method  
         * @name settingsController#getJobTypeArray 
         *
         * @description
         * Formats the job type array from static resource to create related array with id and name attribute only.
         *
         * @returns {Array} Returns populated array of job type
         */
        function getJobTypeArray() {
            var jobTypeArray = [];
            for (var prop in configHelper.jobTypeCode) {
                if (configHelper.jobTypeCode.hasOwnProperty(prop)) {
                    var obj = {
                        id: configHelper.jobTypeCode[prop],
                        name: prop
                    }
                    jobTypeArray.push(obj);
                }
            }
            return jobTypeArray;
        }

        /**
         * @private
         * @ngdoc method  
         * @name settingsController#getAssetsDetails 
         *
         * @description
         * Populates the MEV and EHT array
         */
        function getAssetsDetails() {
            var sortObjects = function (objA, objB) {
                if (objA.name > objB.name) {
                    return 1;
                } else if (objA.name < objB.name) {
                    return -1;
                }
                return 0;
            };
            var queryParam = {
                fields: 'id,name'
            };
            var listOfProps = ['id', 'name'];

            var mevPromise = assetSvc.getMevsSvc(queryParam, listOfProps).then(function (rs) {
                vm.mevArray = rs;
                vm.mevArray.sort(sortObjects);
                vm.mevArray.unshift(selectAllOption);

                vm.formObj.alerts.overSpeeding.contents[0].options = vm.mevArray;
                vm.formObj.alerts.idling.contents[0].options = vm.mevArray;
                vm.formObj.alerts.preventiveMaintenance.contents[0].options = vm.mevArray;
                vm.formObj.alerts.jobDelay.contents[1].options = vm.mevArray;
            }, function (err) {});

            var ehtPromise = assetSvc.getEhtsSvc(queryParam, listOfProps).then(function (rs) {
                vm.ehtArray = rs;
                vm.ehtArray.sort(sortObjects);
                vm.ehtArray.unshift(selectAllOption);
            }, function (err) {});

            return [mevPromise, ehtPromise];
        }

        /**
         * @private
         * @ngdoc method  
         * @name settingsController#isChanged 
         *
         * @param {Object} obj Contains permission object
         *
         * @description
         * Checks if user has changed changed any permission settings
         */
        function isChanged(obj) {
            var isPermissionChanged = Object.keys(obj).some(function (val) {
                return cmnSvc.isObjPresent(obj[val]);
            });
            return isPermissionChanged;
        }

        /**
         * @private
         * @ngdoc method
         * @name settingsController#init
         *
         * @description
         * Initialization function for `settingsController`.  
         * Default profile setting option is selected by default, and user data is fetched from session.
         */
        function init() {
            var tmpUserData = {};
            angular.copy(sessionSvc.userData, tmpUserData);
            vm.formObj.profile.role = tmpUserData.role;
            vm.formObj.profile.username = tmpUserData.username;
            angular.copy(vm.formObj, formObjIntialState);

            if ($state.current.name == 'root.settings.profile') {
                switchView('profile');
            } else if ($state.current.name == 'root.settings.system') {
                switchView('system');
            } else if ($state.current.name == 'root.settings.permissions') {
                switchView('permissions');
            } else if ($state.current.name == 'root.settings.alerts') {
                switchView('alerts');
            } else if ($state.current.name == 'root.settings.audit_log') {
                switchView('auditLog');
            } else {
                switchView('system');
            }

            jobTypeArray = getJobTypeArray();
            
            $scope.$watch(function () {
                return $state.current.name
            }, function (newValue) {
                if (newValue == "root.settings") {
                    switchView("profile")
                }
            });

        }

        init();
    }
})();
