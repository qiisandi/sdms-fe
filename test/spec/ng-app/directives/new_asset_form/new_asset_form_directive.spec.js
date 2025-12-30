'use strict';

describe('tsNewAssetForm', function () {

    /* ======================================== App module definition  ==================================================== */
    beforeEach(module('app'));

    /* ======================================== Injection var definition  ==================================================== */
    var sessionSvc, eventSvc, rootSvc, cmnSvc, svc, mevSvc, foundationApi, $rootScope, $scope, $httpBackend, $compile;

    /* ======================================== Global var definition  ==================================================== */
    var createZoneSvcResp, directiveElement, isolatedScope, getLocationsSvcResp;

    /* ======================================== Service & other modules definitions  ==================================================== */
    beforeEach(function () {
        module(function ($provide) {

            $provide.service('sessionService', function() {

                var stateObj = {
                    leftMenuItems: [],
                    leftSideMenuStates: {},
                    toOpenTab: {}
                }
                
                var userData = {
                    loginId: 'dispatcher0-ura',
                    sessionExpireTime: 0,
                    companyId: 1,
                    companyAcronym: 'lta',
                    username: 'dispatcher0-ura',
                    name: 'Dispatcher',
                    handphoneNumber: '65-98765432',
                    roles: {},
                    ws_config: {}
                }
                
                var getStateObj = jasmine.createSpy('getStateObj').and.callFake(function() {
                    return stateObj;
                });

                var authenticateSession = jasmine.createSpy('authenticateSession').and.callFake(function() {
                    console.log('authenticated session');
                });

                var isUserLoggedIn = jasmine.createSpy('isUserLoggedIn').and.callFake(function() {
                    return true;
                })

                return {
                    userData: userData,
                    getStateObj: getStateObj,
                    authenticateSession: authenticateSession,
                    isUserLoggedIn: isUserLoggedIn
                };
            });
            
            $provide.service('commonService', function () {

                var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                    var type = getObjType(obj);
                    if (type == 'HTMLCollection') {
                        if (obj.length > 0) {
                            return true;
                        } else if (obj.length == 0) {
                            return false;
                        } else {
                            throw new Error(obj + ' comes to htmlCollection if-else but the length is neither 0 or more than 0');
                        }
                    } else {
                        if (obj === null || obj === undefined)
                            return false;
                        else
                            return true;
                    }
                });

                var loadingMode = jasmine.createSpy('loadingMode');
                
                var getUUID = jasmine.createSpy('getUUID').and.callFake(function () {
                    return Math.floor(Math.random() * 20);
                });
                
                var getObjType = jasmine.createSpy('getObjType').and.callFake(function (object) {
                    var prop = {
                        '[object Object]': 'object',
                        '[object Array]': 'array',
                        '[object String]': 'string',
                        '[object Boolean]': 'boolean',
                        '[object Number]': 'number',
                        '[object Null]': 'null',
                        '[object Undefined]': 'undefined',
                        '[object Function]': 'function',
                        '[object Date]': 'date',
                        '[object HTMLDivElement]': 'htmlDivElement',
                        '[object HTMLCollection]': 'htmlCollection',
                        '[object Blob]': 'blob',
                        '[object File]': 'file',
                        '[object MouseEvent]': 'mouse_event',
                        '[object KeyboardEvent]': 'keyboard_event'

                    }
                    return prop[Object.prototype.toString.call(object)];
                });

                var openModal = jasmine.createSpy('openModal');

                var resizeMap = jasmine.createSpy('resizeMap');


                return {
                    isObjPresent: isObjPresent,
                    loadingMode: loadingMode,
                    getObjType: getObjType,
                    openModal: openModal,
                    getUUID: getUUID,
                    resizeMap: resizeMap
                };
            });

            $provide.service('rootService', function ($q) {

                var misc = {
                    bodyContainerSize: 120
                };
                return {
                    misc: misc
                };
            });

            $provide.service('eventsService', function ($q) {

                var on_bodySizeModified = jasmine.createSpy('on_bodySizeModified');

                return {
                    on_bodySizeModified: on_bodySizeModified
                };
            });

            $provide.service('newAssetFormDirectiveService', function ($q) {

                var formDetails = {
                    mev: {
                        "10000": {}
                    },
                    eht: {
                        "10000": {}
                    },
                    fieldOperator: {
                        "10000": {}
                    }
                };

                var getLocationsSvc = jasmine.createSpy('getLocationsSvc').and.callFake(function () {
                    return $q.when(getLocationsSvcResp);
                });

                var addNoteSvc = jasmine.createSpy('addNoteSvc').and.callFake(function (id) {
                    return $q.when({
                        "status": "OK",
                        "message": "Note was successfully created.",
                        "data": {
                            "id": id
                        }
                    });
                });
                
                return {
                    formDetails: formDetails,
                    getLocationsSvc: getLocationsSvc,
                    addNoteSvc: addNoteSvc
                };
            });

            $provide.service('mevService', function ($q) {
                var createZoneSvcResp = {
                    data: {id: 1, name: 'Zone Name'},
                    message: 'Zone created successfully'
                }
                var createZoneSvc = jasmine.createSpy('createZoneSvc').and.callFake(function (zoneData) {
                    return $q.when(createZoneSvcResp);
                });
                var zoneCoordinates = [
                    [11543711.10419803, 161349.01208147145],
                    [11546921.459386006, 160355.33071376415],
                    [11544857.659622306, 158520.84203491992],
                    [11543711.10419803, 161349.01208147145]
                ];

                var notifyZonesRefresh = jasmine.createSpy('notifyZonesRefresh').and.callThrough();
                return {
                    createZoneSvc: createZoneSvc,
                    zoneCoordinates: zoneCoordinates,
                    notifyZonesRefresh: notifyZonesRefresh
                };
            });
        });
    });

    /* ======================================== Injector definition  ==================================================== */


    /* ======================================== Dependency injections & spies setup  ==================================================== */
    beforeEach(inject(function (_sessionService_, _eventsService_, _rootService_, _commonService_, _newAssetFormDirectiveService_, _mevService_, _FoundationApi_, _$rootScope_, _$httpBackend_, _$compile_) {
        sessionSvc = _sessionService_;
        eventSvc = _eventsService_;
        rootSvc = _rootService_;
        cmnSvc = _commonService_;
        svc = _newAssetFormDirectiveService_;
        mevSvc = _mevService_;
        foundationApi = _FoundationApi_;
        $rootScope = _$rootScope_;
        $scope = $rootScope.$new();
        $httpBackend = _$httpBackend_;
        $compile = _$compile_;
    }));

    beforeEach(function () {
        $scope.formObj = {
            type: 'mev',
            dataId: -1,
            isEdit: false,
            header: '',
            submitFormBtnLbl: '',
            formList: []
        };
        $scope.submitForm = function () {};
        directiveElement = getCompiledElement($scope);
        isolatedScope = directiveElement.isolateScope();
    });

    /* ========================================  Element compilation  ==================================================== */
    function getCompiledElement(scopeObj) {
        var element = angular.element('<ts-new-asset-form form-obj="formObj" submit-form="submitForm"></ts-new-asset-form>');
        var initializedElement = $compile(element)(scopeObj);
        $scope.$digest();
        return initializedElement;
    }

    /* ======================================== Unit Testing Specs  ==================================================== */
    describe('formObj property', function () {

        it('expect isolated scope to have property formObj defined', function () {
            expect(isolatedScope.formObj).toBeDefined();
        });

        it('expect formObj property on isolatedScope to be two-way bound', function () {
            isolatedScope.formObj.type = 'value';
            expect($scope.formObj.type).toEqual('value');
        });
    });

    describe('when formObject type is mev', function () {

        beforeEach(function () {
            isolatedScope.formObj = {
                type: 'mev',
                dataId: -1,
                isEdit: false,
                header: '',
                submitFormBtnLbl: '',
                phoneNumber: {},
                formList: [
                    [ // Left container
                        {
                            type: 'picture',
                            label: 'ASSETS.MISC.PICTURE_LABEL',
                            val: '',
                            class: 'pictureObjContainer',
                            name: 'pic',
                            isMutable: true
                        },
                        {
                            type: 'text',
                            label: 'ASSETS.MISC.NAME_LABEL',
                            val: '',
                            name: 'name',
                            class: 'halfWidth ',
                            isRequired: true,
                            isMutable: false
                        },
                        {
                            type: 'text',
                            label: 'ASSETS.MEV.PLATE_NUMBER_LABEL',
                            val: '',
                            name: 'plateNumber',
                            class: 'halfWidth ',
                            isRequired: true,
                            isMutable: false
                        },
                        {
                            type: 'date',
                            label: 'ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL',
                            val: '',
                            name: 'unavailabilityStart',
                            minLimit: '',
                            maxLimit: '',
                            class: 'halfWidth ',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'date',
                            label: 'ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL',
                            val: '',
                            name: 'unavailabilityEnd',
                            minLimit: '',
                            maxLimit: '',
                            class: 'halfWidth ',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'address',
                            label: 'ASSETS.MISC.BASE_LOCATION_LABEL',
                            val: '',
                            name: 'baseLocation',
                            class: 'halfWidth ',
                            isRequired: true,
                            isMutable: true
                        },
                        {
                            type: 'dropdown',
                            label: 'ASSETS.ZONES.ZONE_LABEL',
                            name: 'zones',
                            list: [],
                            selected: '',
                            class: 'halfWidth',
                            isRequired: false,
                            isMutable: true,
                            modalObj: {
                                newZoneModal: true, //A hyperlink to open a modal to create new zone
                                newZoneModalLabel: 'COMMON.ACTIONS.CREATE_NEW'
                            }
                        },
                        {
                            name: 'zoneMap',
                            class: 'fullWidth',
                            objDetails: ''
                        }
                    ],

                    [ // Mid container
                        {
                            type: 'text',
                            label: 'ASSETS.MEV.BRAND_LABEL',
                            val: '',
                            name: 'brand',
                            class: '',
                            isRequired: false,
                            isMutable: true
                        },
                        {
                            type: 'text',
                            label: 'ASSETS.MEV.MODEL_LABEL',
                            val: '',
                            name: 'model',
                            class: '',
                            isRequired: false,
                            isMutable: true
                        },
                        {
                            type: 'number',
                            label: 'ASSETS.MEV.MILEAGE_LABEL',
                            name: 'mileage',
                            class: 'halfWidth ',
                            isRequired: false,
                            isMutable: true
                        },
                        {
                            type: 'dropdown',
                            label: 'ASSETS.EHT.EHT_LABEL',
                            name: 'eht',
                            list: [],
                            selected: {},
                            class: 'halfWidth',
                            isRequired: false,
                            isMutable: true
                        }
                    ],

                    [ // Right container
                        {
                            type: 'text',
                            label: 'ASSETS.MISC.CONTRACTOR_LABEL',
                            name: 'contractor',
                            class: '',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'phoneNumber',
                            label: 'ASSETS.MISC.CONTRACTOR_NUMBER_LABEL',
                            name: 'contractorPhoneNumber',
                            class: '',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'date',
                            label: 'ASSETS.MISC.CONTRACT_START_LABEL',
                            name: 'contractStart',
                            minLimit: '',
                            maxLimit: '',
                            class: 'halfWidth ',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'date',
                            label: 'ASSETS.MISC.CONTRACT_END_LABEL',
                            name: 'contractEnd',
                            minLimit: '',
                            maxLimit: '',
                            class: 'halfWidth',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'text',
                            label: 'ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL',
                            name: 'contractSupervisor',
                            class: 'halfWidth',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'phoneNumber',
                            label: 'ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL',
                            name: 'contractSupervisorPhoneNumber',
                            class: 'halfWidth',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'notes',
                            label: 'ASSETS.MISC.NOTES_LABEL',
                            notesList: [],
                            class: 'halfWidth',
                            isMutable: true
                        }
                    ]
                ]
            };
        });

        describe('submitForm property', function () {

            it('expect isolated scope to have property submitForm defined', function () {
                expect(isolatedScope.submitForm).toBeDefined();
            });
        });

        describe('submitFormCreated', function () {

            it('expect submitFormCreated to be defined', function () {
                expect(isolatedScope.submitFormCreated).toBeDefined();
            });

            it('expect to successfully submit form', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "mev",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.MEV.EDIT_MEV",
                    "submitFormBtnLbl": "ASSETS.MEV.SUBMIT_MEV",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "class": "pictureObjContainer",
                                "name": "pic"

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "MEV34",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MEV.PLATE_NUMBER_LABEL",
                                "val": "wb34-1234",
                                "name": "plateNumber",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": 1487661318,
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10000,
                                    "name": "AsystPark"
                                },
                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "dropdown",
                                "label": "ASSETS.ZONES.ZONE_LABEL",
                                "name": "zones",
                                "list": [

                                ],
                                "selected": "",
                                "class": "halfWidth",
                                "isRequired": false,
                                "modalObj": {
                                    "newZoneModal": true,
                                    "newZoneModalLabel": "COMMON.ACTIONS.CREATE_NEW"
                                }
                            },
                            {
                                name: 'zoneMap',
                                class: 'fullWidth',
                                objDetails: ''
                            }
                        ],
                        [{
                                "type": "text",
                                "label": "ASSETS.MEV.BRAND_LABEL",
                                "val": "toyota",
                                "name": "brand",
                                "class": "",
                                "isRequired": false

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MEV.MODEL_LABEL",
                                "val": "i10",
                                "name": "model",
                                "class": "",
                                "isRequired": false

                            },
                            {
                                "type": "number",
                                "label": "ASSETS.MEV.MILEAGE_LABEL",
                                "name": "mileage",
                                "class": "halfWidth ",
                                "isRequired": false,
                                "val": 21
                            },
                            {
                                "type": "dropdown",
                                "label": "ASSETS.EHT.EHT_LABEL",
                                "name": "eht",
                                "list": [

                                ],
                                "selected": {

                                },
                                "class": "halfWidth",
                                "isRequired": false

                            }
                        ],
                        [{
                                "type": "text",
                                "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                                "name": "contractor",
                                "class": "",
                                "isRequired": false,
                                "val": "Deepak"
                            },
                            {
                                "type": "phoneNumber",
                                "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                                "name": "contractorPhoneNumber",
                                "class": "",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                                "name": "contractStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false,
                                "val": 1487661318
                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                                "name": "contractEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth",
                                "isRequired": false,
                                "val": 1487681318
                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                                "name": "contractSupervisor",
                                "class": "halfWidth",
                                "isRequired": false,
                                "val": "Mohit"
                            },
                            {
                                "type": "phoneNumber",
                                "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                                "name": "contractSupervisorPhoneNumber",
                                "class": "halfWidth",
                                "isRequired": false

                            },
                            {
                                "type": "notes",
                                "label": "ASSETS.MISC.NOTES_LABEL",
                                "notesList": [

                                ],
                                "class": "halfWidth"

                            }
                        ]
                    ],
                    "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        },
                        {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }
                    ],
                    "misc": {
                        "notesList": [{
                                "id": 10000,
                                "message": "EHT working hour 1am-2pm",
                                "createdBy": null,
                                "createdAt": null
                            },
                            {
                                "id": 10001,
                                "message": "EHT not working hour",
                                "createdBy": null,
                                "createdAt": null
                            }
                        ],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {

                        }
                    }
                };
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).toHaveBeenCalled();
            })

            it('expect to validate on text field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "mev",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.MEV.EDIT_MEV",
                    "submitFormBtnLbl": "ASSETS.MEV.SUBMIT_MEV",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "class": "pictureObjContainer",
                                "name": "pic"
                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "MEV34",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true
                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MEV.PLATE_NUMBER_LABEL",
                                "val": "",
                                "name": "plateNumber",
                                "class": "halfWidth ",
                                "isRequired": true
                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": 1487661318,
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false
                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false
                            },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10021,
                                    "name": "Location 1"
                                },
                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": true

                            }, {
                                "type": "dropdown",
                                "label": "ASSETS.ZONES.ZONE_LABEL",
                                "name": "zones",
                                "list": [],
                                "selected": "",
                                "class": "halfWidth",
                                "isRequired": false,
                                "modalObj": {
                                    "newZoneModal": true,
                                    "newZoneModalLabel": "COMMON.ACTIONS.CREATE_NEW"
                                }
                            }, {
                                name: 'zoneMap',
                                class: 'fullWidth',
                                objDetails: ''
                            }
                        ],
                        [{
                            "type": "text",
                            "label": "ASSETS.MEV.BRAND_LABEL",
                            "val": "toyota",
                            "name": "brand",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "text",
                            "label": "ASSETS.MEV.MODEL_LABEL",
                            "val": "i10",
                            "name": "model",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "number",
                            "label": "ASSETS.MEV.MILEAGE_LABEL",
                            "name": "mileage",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 21
                        }, {
                            "type": "dropdown",
                            "label": "ASSETS.EHT.EHT_LABEL",
                            "name": "eht",
                            "list": [],
                            "selected": {},
                            "class": "halfWidth",
                            "isRequired": false

                        }],
                        [{
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                            "name": "contractor",
                            "class": "",
                            "isRequired": false,
                            "val": "Deepak"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                            "name": "contractorPhoneNumber",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                            "name": "contractStart",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 1487661318
                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                            "name": "contractEnd",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": 1487681318
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                            "name": "contractSupervisor",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": "Mohit"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                            "name": "contractSupervisorPhoneNumber",
                            "class": "halfWidth",
                            "isRequired": false

                        }, {
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": "halfWidth"

                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "EHT working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "EHT not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                };
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })

            it('expect to validate on picture field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "mev",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.MEV.EDIT_MEV",
                    "submitFormBtnLbl": "ASSETS.MEV.SUBMIT_MEV",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "isRequired": true,
                                "class": "pictureObjContainer",
                                "name": "pic"

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "MEV34",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MEV.PLATE_NUMBER_LABEL",
                                "val": "asa",
                                "name": "plateNumber",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": 1487661318,
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10021,
                                    "name": "Location 1"
                                },
                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": true

                            }, {
                                "type": "dropdown",
                                "label": "ASSETS.ZONES.ZONE_LABEL",
                                "name": "zones",
                                "list": [],
                                "selected": "",
                                "class": "halfWidth",
                                "isRequired": false,
                                "modalObj": {
                                    "newZoneModal": true,
                                    "newZoneModalLabel": "COMMON.ACTIONS.CREATE_NEW"
                                }
                            }, {
                                name: 'zoneMap',
                                class: 'fullWidth',
                                objDetails: ''
                            }
                        ],
                        [{
                            "type": "text",
                            "label": "ASSETS.MEV.BRAND_LABEL",
                            "val": "toyota",
                            "name": "brand",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "text",
                            "label": "ASSETS.MEV.MODEL_LABEL",
                            "val": "i10",
                            "name": "model",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "number",
                            "label": "ASSETS.MEV.MILEAGE_LABEL",
                            "name": "mileage",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 21
                        }, {
                            "type": "dropdown",
                            "label": "ASSETS.EHT.EHT_LABEL",
                            "name": "eht",
                            "list": [],
                            "selected": {},
                            "class": "halfWidth",
                            "isRequired": false

                        }],
                        [{
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                            "name": "contractor",
                            "class": "",
                            "isRequired": false,
                            "val": "Deepak"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                            "name": "contractorPhoneNumber",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                            "name": "contractStart",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 1487661318
                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                            "name": "contractEnd",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": 1487681318
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                            "name": "contractSupervisor",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": "Mohit"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                            "name": "contractSupervisorPhoneNumber",
                            "class": "halfWidth",
                            "isRequired": false

                        }, {
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": "halfWidth"

                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "EHT working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "EHT not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                };
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })

            it('expect to validate on tag field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "mev",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.MEV.EDIT_MEV",
                    "submitFormBtnLbl": "ASSETS.MEV.SUBMIT_MEV",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "isRequired": true,
                                "class": "pictureObjContainer",
                                "name": "pic"

                            },
                            {
                                "type": "tag",
                                "tagList": [],
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MEV.PLATE_NUMBER_LABEL",
                                "val": "asa",
                                "name": "plateNumber",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": 1487661318,
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10021,
                                    "name": "Location 1"
                                },
                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": true

                            }, {
                                "type": "dropdown",
                                "label": "ASSETS.ZONES.ZONE_LABEL",
                                "name": "zones",
                                "list": [],
                                "selected": "",
                                "class": "halfWidth",
                                "isRequired": false,
                                "modalObj": {
                                    "newZoneModal": true,
                                    "newZoneModalLabel": "COMMON.ACTIONS.CREATE_NEW"
                                }
                            }, {
                                name: 'zoneMap',
                                class: 'fullWidth',
                                objDetails: ''
                            }
                        ],
                        [{
                            "type": "text",
                            "label": "ASSETS.MEV.BRAND_LABEL",
                            "val": "toyota",
                            "name": "brand",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "text",
                            "label": "ASSETS.MEV.MODEL_LABEL",
                            "val": "i10",
                            "name": "model",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "number",
                            "label": "ASSETS.MEV.MILEAGE_LABEL",
                            "name": "mileage",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 21
                        }, {
                            "type": "dropdown",
                            "label": "ASSETS.EHT.EHT_LABEL",
                            "name": "eht",
                            "list": [],
                            "selected": {},
                            "class": "halfWidth",
                            "isRequired": false

                        }],
                        [{
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                            "name": "contractor",
                            "class": "",
                            "isRequired": false,
                            "val": "Deepak"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                            "name": "contractorPhoneNumber",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                            "name": "contractStart",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 1487661318
                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                            "name": "contractEnd",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": 1487681318
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                            "name": "contractSupervisor",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": "Mohit"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                            "name": "contractSupervisorPhoneNumber",
                            "class": "halfWidth",
                            "isRequired": false

                        }, {
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": "halfWidth"

                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "EHT working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "EHT not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                }
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })

            it('expect to validate on notes field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.notesList = null;
                isolatedScope.formObj = {
                    "type": "mev",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.MEV.EDIT_MEV",
                    "submitFormBtnLbl": "ASSETS.MEV.SUBMIT_MEV",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "isRequired": true,
                                "class": "pictureObjContainer",
                                "name": "pic"

                            },
                            {
                                "type": "notes",
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MEV.PLATE_NUMBER_LABEL",
                                "val": "asa",
                                "name": "plateNumber",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": 1487661318,
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10021,
                                    "name": "Location 1"
                                },
                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": true

                            }, {
                                "type": "dropdown",
                                "label": "ASSETS.ZONES.ZONE_LABEL",
                                "name": "zones",
                                "list": [],
                                "selected": "",
                                "class": "halfWidth",
                                "isRequired": false,
                                "modalObj": {
                                    "newZoneModal": true,
                                    "newZoneModalLabel": "COMMON.ACTIONS.CREATE_NEW"
                                }
                            }
                        ],
                        [{
                            "type": "text",
                            "label": "ASSETS.MEV.BRAND_LABEL",
                            "val": "toyota",
                            "name": "brand",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "text",
                            "label": "ASSETS.MEV.MODEL_LABEL",
                            "val": "i10",
                            "name": "model",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "number",
                            "label": "ASSETS.MEV.MILEAGE_LABEL",
                            "name": "mileage",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 21
                        }, {
                            "type": "dropdown",
                            "label": "ASSETS.EHT.EHT_LABEL",
                            "name": "eht",
                            "list": [],
                            "selected": {},
                            "class": "halfWidth",
                            "isRequired": false

                        }],
                        [{
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                            "name": "contractor",
                            "class": "",
                            "isRequired": false,
                            "val": "Deepak"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                            "name": "contractorPhoneNumber",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                            "name": "contractStart",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 1487661318
                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                            "name": "contractEnd",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": 1487681318
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                            "name": "contractSupervisor",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": "Mohit"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                            "name": "contractSupervisorPhoneNumber",
                            "class": "halfWidth",
                            "isRequired": false

                        }, {
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": "halfWidth"

                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "EHT working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "EHT not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                }
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })

            it('expect to validate on date field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "mev",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.MEV.EDIT_MEV",
                    "submitFormBtnLbl": "ASSETS.MEV.SUBMIT_MEV",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                                    [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "isRequired": true,
                                "class": "pictureObjContainer",
                                "name": "pic"

                                        },
                            {
                                "type": "text",
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "MEV34",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true

                                        },
                            {
                                "type": "text",
                                "label": "ASSETS.MEV.PLATE_NUMBER_LABEL",
                                "val": "asa",
                                "name": "plateNumber",
                                "class": "halfWidth ",
                                "isRequired": true

                                        },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": "",
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                                        },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                                        },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10021,
                                    "name": "Location 1"
                                },
                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": true

                                        }, {
                                "type": "dropdown",
                                "label": "ASSETS.ZONES.ZONE_LABEL",
                                "name": "zones",
                                "list": [],
                                "selected": "",
                                "class": "halfWidth",
                                "isRequired": false,
                                "modalObj": {
                                    "newZoneModal": true,
                                    "newZoneModalLabel": "COMMON.ACTIONS.CREATE_NEW"
                                }
                                        }, {
                                name: 'zoneMap',
                                class: 'fullWidth',
                                objDetails: ''
                                        }
                                    ],
                                    [{
                            "type": "text",
                            "label": "ASSETS.MEV.BRAND_LABEL",
                            "val": "toyota",
                            "name": "brand",
                            "class": "",
                            "isRequired": false

                                    }, {
                            "type": "text",
                            "label": "ASSETS.MEV.MODEL_LABEL",
                            "val": "i10",
                            "name": "model",
                            "class": "",
                            "isRequired": false

                                    }, {
                            "type": "number",
                            "label": "ASSETS.MEV.MILEAGE_LABEL",
                            "name": "mileage",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 21
                                    }, {
                            "type": "dropdown",
                            "label": "ASSETS.EHT.EHT_LABEL",
                            "name": "eht",
                            "list": [],
                            "selected": {},
                            "class": "halfWidth",
                            "isRequired": false

                                    }],
                                    [{
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                            "name": "contractor",
                            "class": "",
                            "isRequired": false,
                            "val": "Deepak"
                                    }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                            "name": "contractorPhoneNumber",
                            "class": "",
                            "isRequired": false

                                    }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                            "name": "contractStart",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 1487661318
                                    }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                            "name": "contractEnd",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": 1487681318
                                    }, {
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                            "name": "contractSupervisor",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": "Mohit"
                                    }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                            "name": "contractSupervisorPhoneNumber",
                            "class": "halfWidth",
                            "isRequired": false

                                    }, {
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": "halfWidth"

                                    }]
                                ],
                    "notesList": [{
                        "id": 10000,
                        "message": "EHT working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                                }, {
                        "id": 10001,
                        "message": "EHT not working hour",
                        "createdBy": null,
                        "createdAt": null
                                }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                                    }, {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                                    }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                };
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })
        });
    });

    describe('when formObject type is eht', function () {

        beforeEach(function () {
            isolatedScope.formObj = {
                type: 'eht',
                dataId: 1000,
                isEdit: false,
                header: '',
                submitFormBtnLbl: '',
                phoneNumber: {},
                formList: [
                    [ // Left container
                        {
                            type: 'picture',
                            label: 'ASSETS.MISC.PICTURE_LABEL',
                            val: '',
                            class: 'pictureObjContainer',
                            name: 'pic',
                            isMutable: true
                        },
                        {
                            type: 'text',
                            label: 'ASSETS.MISC.NAME_LABEL',
                            val: '',
                            name: 'name',
                            class: 'halfWidth ',
                            isRequired: true,
                            isMutable: false
                        },
                        {
                            type: 'date',
                            label: 'ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL',
                            val: '',
                            name: 'unavailabilityStart',
                            minLimit: '',
                            maxLimit: '',
                            class: 'halfWidth ',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'date',
                            label: 'ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL',
                            val: '',
                            name: 'unavailabilityEnd',
                            minLimit: '',
                            maxLimit: '',
                            class: 'halfWidth ',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'address',
                            label: 'ASSETS.MISC.BASE_LOCATION_LABEL',
                            val: '',
                            name: 'baseLocation',
                            class: 'halfWidth ',
                            isRequired: true,
                            isMutable: true
                        }
                    ],

                    [ // Mid container
                        {
                            type: 'text',
                            label: 'ASSETS.MISC.CONTRACTOR_LABEL',
                            name: 'contractor',
                            class: '',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'phoneNumber',
                            label: 'ASSETS.MISC.CONTRACTOR_NUMBER_LABEL',
                            name: 'contractorPhoneNumber',
                            class: '',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'date',
                            label: 'ASSETS.MISC.CONTRACT_START_LABEL',
                            name: 'contractStart',
                            minLimit: '',
                            maxLimit: '',
                            class: 'halfWidth ',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'date',
                            label: 'ASSETS.MISC.CONTRACT_END_LABEL',
                            name: 'contractEnd',
                            minLimit: '',
                            maxLimit: '',
                            class: 'halfWidth',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'text',
                            label: 'ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL',
                            name: 'contractSupervisor',
                            class: 'halfWidth',
                            isRequired: false,
                            isMutable: false
                        },
                        {
                            type: 'phoneNumber',
                            label: 'ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL',
                            name: 'contractSupervisorPhoneNumber',
                            class: 'halfWidth',
                            isRequired: false,
                            isMutable: false
                        }
                    ],

                    [ // Right container
                        {
                            type: 'notes',
                            label: 'ASSETS.MISC.NOTES_LABEL',
                            notesList: [],
                            class: 'halfWidth',
                            isMutable: true
                        }
                    ]
                ]
            };
        });

        describe('submitForm property', function () {

            it('expect isolated scope to have property submitForm defined', function () {
                expect(isolatedScope.submitForm).toBeDefined();
            });
        });

        describe('submitFormCreated', function () {

            it('expect submitFormCreated to be defined', function () {
                expect(isolatedScope.submitFormCreated).toBeDefined();
            });

            it('expect to successfully submit form', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "eht",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.MEV.EDIT_MEV",
                    "submitFormBtnLbl": "ASSETS.MEV.SUBMIT_MEV",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "class": "pictureObjContainer",
                                "name": "pic"

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "MEV34",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": 1487661318,
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10000,
                                    "name": "AsystPark"
                                },
                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": false

                            }
                        ],
                        [{
                                "type": "text",
                                "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                                "name": "contractor",
                                "class": "",
                                "isRequired": false,
                                "val": "Deepak"
                            },
                            {
                                "type": "phoneNumber",
                                "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                                "name": "contractorPhoneNumber",
                                "class": "",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                                "name": "contractStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false,
                                "val": 1487661318
                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                                "name": "contractEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth",
                                "isRequired": false,
                                "val": 1487681318
                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                                "name": "contractSupervisor",
                                "class": "halfWidth",
                                "isRequired": false,
                                "val": "Mohit"
                            },
                            {
                                "type": "phoneNumber",
                                "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                                "name": "contractSupervisorPhoneNumber",
                                "class": "halfWidth",
                                "isRequired": false

                            }
                        ],
                        [{
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [

                            ],
                            "class": "halfWidth"

                        }]
                    ],
                    "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        },
                        {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }
                    ],
                    "misc": {
                        "notesList": [{
                                "id": 10000,
                                "message": "EHT working hour 1am-2pm",
                                "createdBy": null,
                                "createdAt": null
                            },
                            {
                                "id": 10001,
                                "message": "EHT not working hour",
                                "createdBy": null,
                                "createdAt": null
                            }
                        ],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {

                        }
                    }
                };
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).toHaveBeenCalled();
            })

            it('expect to validate on text field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "eht",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.EHT.EDIT_EHT",
                    "submitFormBtnLbl": "ASSETS.EHT.SUBMIT_EHT",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "class": "pictureObjContainer",
                                "name": "pic"

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "EHT34",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.EHT.PLATE_NUMBER_LABEL",
                                "val": "",
                                "name": "plateNumber",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": 1487661318,
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10021,
                                    "name": "Location 1"
                                },

                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": true

                            }
                        ],
                        [{
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                            "name": "contractor",
                            "class": "",
                            "isRequired": false,
                            "val": "Deepak"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                            "name": "contractorPhoneNumber",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                            "name": "contractStart",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 1487661318
                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                            "name": "contractEnd",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": 1487681318
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                            "name": "contractSupervisor",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": "Mohit"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                            "name": "contractSupervisorPhoneNumber",
                            "class": "halfWidth",
                            "isRequired": false

                        }],
                        [{
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": "halfWidth"

                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "EHT working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "EHT not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                };
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })

            it('expect to validate on picture field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "eht",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.EHT.EDIT_EHT",
                    "submitFormBtnLbl": "ASSETS.EHT.SUBMIT_EHT",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "isRequired": true,
                                "class": "pictureObjContainer",
                                "name": "pic"

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "EHT34",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.EHT.PLATE_NUMBER_LABEL",
                                "val": "asa",
                                "name": "plateNumber",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": 1487661318,
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10021,
                                    "name": "Location 1"
                                },

                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": true

                            }
                        ],
                        [{
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                            "name": "contractor",
                            "class": "",
                            "isRequired": false,
                            "val": "Deepak"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                            "name": "contractorPhoneNumber",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                            "name": "contractStart",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 1487661318
                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                            "name": "contractEnd",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": 1487681318
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                            "name": "contractSupervisor",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": "Mohit"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                            "name": "contractSupervisorPhoneNumber",
                            "class": "halfWidth",
                            "isRequired": false

                        }],
                        [{
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": "halfWidth"

                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "EHT working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "EHT not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                };
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })

            it('expect to validate on tag field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "eht",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.EHT.EDIT_EHT",
                    "submitFormBtnLbl": "ASSETS.EHT.SUBMIT_EHT",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "isRequired": true,
                                "class": "pictureObjContainer",
                                "name": "pic"

                            },
                            {
                                "type": "tag",
                                "tagList": [],
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.EHT.PLATE_NUMBER_LABEL",
                                "val": "asa",
                                "name": "plateNumber",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": 1487661318,
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10021,
                                    "name": "Location 1"
                                },

                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": true

                            }
                        ],
                        [{
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                            "name": "contractor",
                            "class": "",
                            "isRequired": false,
                            "val": "Deepak"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                            "name": "contractorPhoneNumber",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                            "name": "contractStart",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 1487661318
                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                            "name": "contractEnd",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": 1487681318
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                            "name": "contractSupervisor",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": "Mohit"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                            "name": "contractSupervisorPhoneNumber",
                            "class": "halfWidth",
                            "isRequired": false

                        }],
                        [{
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": "halfWidth"

                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "EHT working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "EHT not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                }
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })

            it('expect to validate on notes field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.notesList = null;
                isolatedScope.formObj = {
                    "type": "eht",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.EHT.EDIT_EHT",
                    "submitFormBtnLbl": "ASSETS.EHT.SUBMIT_EHT",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                                "type": "picture",
                                "label": "ASSETS.MISC.PICTURE_LABEL",
                                "val": "",
                                "isRequired": true,
                                "class": "pictureObjContainer",
                                "name": "pic"

                            },
                            {
                                "type": "notes",
                                "label": "ASSETS.MISC.NAME_LABEL",
                                "val": "",
                                "name": "name",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "text",
                                "label": "ASSETS.EHT.PLATE_NUMBER_LABEL",
                                "val": "asa",
                                "name": "plateNumber",
                                "class": "halfWidth ",
                                "isRequired": true

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
                                "val": 1487661318,
                                "name": "unavailabilityStart",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "date",
                                "label": "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
                                "val": 1487861318,
                                "name": "unavailabilityEnd",
                                "minLimit": "",
                                "maxLimit": "",
                                "class": "halfWidth ",
                                "isRequired": false

                            },
                            {
                                "type": "address",
                                "label": "ASSETS.MISC.BASE_LOCATION_LABEL",
                                "val": {
                                    "id": 10021,
                                    "name": "Location 1"
                                },
                                "name": "baseLocation",
                                "class": "halfWidth ",
                                "isRequired": true

                            }
                        ],
                        [{
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACTOR_LABEL",
                            "name": "contractor",
                            "class": "",
                            "isRequired": false,
                            "val": "Deepak"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
                            "name": "contractorPhoneNumber",
                            "class": "",
                            "isRequired": false

                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_START_LABEL",
                            "name": "contractStart",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth ",
                            "isRequired": false,
                            "val": 1487661318
                        }, {
                            "type": "date",
                            "label": "ASSETS.MISC.CONTRACT_END_LABEL",
                            "name": "contractEnd",
                            "minLimit": "",
                            "maxLimit": "",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": 1487681318
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
                            "name": "contractSupervisor",
                            "class": "halfWidth",
                            "isRequired": false,
                            "val": "Mohit"
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
                            "name": "contractSupervisorPhoneNumber",
                            "class": "halfWidth",
                            "isRequired": false

                        }],
                        [{
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": "halfWidth"

                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "EHT working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "EHT not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "EHT working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "EHT not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                }
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })

        });
    });

    describe('when formObject type is field operator', function () {

        beforeEach(function () {
            isolatedScope.formObj = {
                type: 'fieldOperator',
                dataId: 1000,
                isEdit: false,
                header: '',
                submitFormBtnLbl: '',
                phoneNumber: {},
                formList: [
                    [{
                        "type": "picture",
                        "label": "ASSETS.MISC.PICTURE_LABEL",
                        "val": "",
                        "class": "pictureObjContainer",
                        "name": "pic"
                    }, {
                        "type": "text",
                        "label": "ASSETS.MISC.NAME_LABEL",
                        "val": "Abbie Mueller",
                        "name": "name",
                        "isRequired": true
                    }, {
                        "type": "text",
                        "label": "ASSETS.FIELD_OPERATOR.LICENSE_NUMBER_LABEL",
                        "val": "SG-279-8891",
                        "name": "licenseNumber",
                        "isRequired": true
                    }, {
                        "type": "phoneNumber",
                        "label": "ASSETS.FIELD_OPERATOR.PHONE_NUMBER_LABEL",
                        "name": "phoneNumber",
                        "class": "",
                        "isRequired": false
                    }, {
                        "type": "twoRadioBtn",
                        "label": "ASSETS.FIELD_OPERATOR.ROLE_LABEL",
                        "val": "",
                        "name": "role",
                        "contents": [{
                            "label": "ASSETS.FIELD_OPERATOR.OPERATOR_LABEL",
                            "val": "operator",
                            "isSelected": false
                        }, {
                            "label": "ASSETS.FIELD_OPERATOR.DRIVER_LABEL",
                            "val": "driver",
                            "isSelected": true
                        }],
                        "isRequired": true
                    }],
                    [{
                        "type": "table",
                        "label": "ASSETS.FIELD_OPERATOR.WORKING_HOURS_LABEL",
                        "name": "workingHours",
                        "headers": [{
                            "label": "COMMON.DAY_LABEL",
                            "class": "dayColContainer"
                        }, {
                            "label": "ASSETS.FIELD_OPERATOR.START_TIME_LABEL",
                            "class": "startTimeColContainer"
                        }, {
                            "label": "ASSETS.FIELD_OPERATOR.END_TIME_LABEL",
                            "class": "endTimeColContainer"
                        }, {
                            "label": "ASSETS.FIELD_OPERATOR.BREAK_START_LABEL",
                            "class": "breakStartColContainer"
                        }, {
                            "label": "ASSETS.FIELD_OPERATOR.BREAK_END_LABEL",
                            "class": "breakEndColContainer"
                        }, {
                            "label": "ASSETS.FIELD_OPERATOR.BREAK_DURATION_LABEL",
                            "class": "breakDurationColContainer"
                        }],
                        "contents": [{
                            "day": "COMMON.DAYS.MONDAY_SHORT_LABEL",
                            "startTime": "10:00",
                            "endTime": "17:00",
                            "breakStart": "13:00",
                            "breakEnd": "14:00",
                            "breakDuration": 1,
                            "apiMappedDayName": "monday"
                        }, {
                            "day": "COMMON.DAYS.TUESDAY_SHORT_LABEL",
                            "startTime": "09:00",
                            "endTime": "18:00",
                            "breakStart": "13:00",
                            "breakEnd": "14:00",
                            "breakDuration": 1,
                            "apiMappedDayName": "tuesday"
                        }, {
                            "day": "COMMON.DAYS.WEDNESDAY_SHORT_LABEL",
                            "startTime": "10:00",
                            "endTime": "18:00",
                            "breakStart": "14:00",
                            "breakEnd": "16:00",
                            "breakDuration": 2,
                            "apiMappedDayName": "wednesday"
                        }, {
                            "day": "COMMON.DAYS.THURSDAY_SHORT_LABEL",
                            "startTime": "09:00",
                            "endTime": "17:00",
                            "breakStart": "13:00",
                            "breakEnd": "14:00",
                            "breakDuration": 1,
                            "apiMappedDayName": "thursday"
                        }, {
                            "day": "COMMON.DAYS.FRIDAY_SHORT_LABEL",
                            "startTime": "07:00",
                            "endTime": "19:00",
                            "breakStart": "11:00",
                            "breakEnd": "13:00",
                            "breakDuration": 2,
                            "apiMappedDayName": "friday"
                        }, {
                            "day": "COMMON.DAYS.SATURDAY_SHORT_LABEL",
                            "startTime": "07:00",
                            "endTime": "19:00",
                            "breakStart": "13:00",
                            "breakEnd": "15:00",
                            "breakDuration": 2,
                            "apiMappedDayName": "saturday"
                        }, {
                            "day": "COMMON.DAYS.SUNDAY_SHORT_LABEL",
                            "startTime": "07:00",
                            "endTime": "19:00",
                            "breakStart": "13:00",
                            "breakEnd": "14:00",
                            "breakDuration": 1,
                            "apiMappedDayName": "sunday"
                        }]
                    }],
                    [{
                        "type": "notes",
                        "label": "ASSETS.MISC.NOTES_LABEL",
                        "notesList": [],
                        "class": ""
                    }]
                ]
            };
        });

        describe('submitForm property', function () {

            it('expect isolated scope to have property submitForm defined', function () {
                expect(isolatedScope.submitForm).toBeDefined();
            });
        });

        describe('submitFormCreated', function () {

            it('expect submitFormCreated to be defined', function () {
                expect(isolatedScope.submitFormCreated).toBeDefined();
            });

            it('expect to successfully submit form', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "fieldOperator",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.FIELD_OPERATOR.EDIT_FIELD_OPERATOR",
                    "submitFormBtnLbl": "ASSETS.FIELD_OPERATOR.SUBMIT_FIELD_OPERATOR",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                            "type": "picture",
                            "label": "ASSETS.MISC.PICTURE_LABEL",
                            "val": "",
                            "class": "pictureObjContainer",
                            "name": "pic"
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.NAME_LABEL",
                            "val": "Abbie Mueller",
                            "name": "name",
                            "isRequired": true
                        }, {
                            "type": "text",
                            "label": "ASSETS.FIELD_OPERATOR.LICENSE_NUMBER_LABEL",
                            "val": "SG-279-8891",
                            "name": "licenseNumber",
                            "isRequired": true
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.FIELD_OPERATOR.PHONE_NUMBER_LABEL",
                            "name": "phoneNumber",
                            "class": "",
                            "isRequired": false
                        }, {
                            "type": "twoRadioBtn",
                            "label": "ASSETS.FIELD_OPERATOR.ROLE_LABEL",
                            "val": "",
                            "name": "role",
                            "contents": [{
                                "label": "ASSETS.FIELD_OPERATOR.OPERATOR_LABEL",
                                "val": "operator",
                                "isSelected": false
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.DRIVER_LABEL",
                                "val": "driver",
                                "isSelected": true
                            }],
                            "isRequired": true
                        }],
                        [{
                            "type": "table",
                            "label": "ASSETS.FIELD_OPERATOR.WORKING_HOURS_LABEL",
                            "name": "workingHours",
                            "headers": [{
                                "label": "COMMON.DAY_LABEL",
                                "class": "dayColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.START_TIME_LABEL",
                                "class": "startTimeColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.END_TIME_LABEL",
                                "class": "endTimeColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_START_LABEL",
                                "class": "breakStartColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_END_LABEL",
                                "class": "breakEndColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_DURATION_LABEL",
                                "class": "breakDurationColContainer"
                            }],
                            "contents": [{
                                "day": "COMMON.DAYS.MONDAY_SHORT_LABEL",
                                "startTime": "10:00",
                                "endTime": "17:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "monday"
                            }, {
                                "day": "COMMON.DAYS.TUESDAY_SHORT_LABEL",
                                "startTime": "09:00",
                                "endTime": "18:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "tuesday"
                            }, {
                                "day": "COMMON.DAYS.WEDNESDAY_SHORT_LABEL",
                                "startTime": "10:00",
                                "endTime": "18:00",
                                "breakStart": "14:00",
                                "breakEnd": "16:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "wednesday"
                            }, {
                                "day": "COMMON.DAYS.THURSDAY_SHORT_LABEL",
                                "startTime": "09:00",
                                "endTime": "17:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "thursday"
                            }, {
                                "day": "COMMON.DAYS.FRIDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "11:00",
                                "breakEnd": "13:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "friday"
                            }, {
                                "day": "COMMON.DAYS.SATURDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "13:00",
                                "breakEnd": "15:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "saturday"
                            }, {
                                "day": "COMMON.DAYS.SUNDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "sunday"
                            }]
                        }],
                        [{
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": ""
                        }]
                    ],
                    "notesList": [{
                            "id": 10000,
                            "message": "FO working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        },
                        {
                            "id": 10001,
                            "message": "FO not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }
                    ],
                    "misc": {
                        "notesList": [{
                                "id": 10000,
                                "message": "FO working hour 1am-2pm",
                                "createdBy": null,
                                "createdAt": null
                            },
                            {
                                "id": 10001,
                                "message": "FO not working hour",
                                "createdBy": null,
                                "createdAt": null
                            }
                        ],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {

                        }
                    }
                };
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).toHaveBeenCalled();
            })

            it('expect to validate on text field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "fieldOperator",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.FIELD_OPERATOR.EDIT_FIELD_OPERATOR",
                    "submitFormBtnLbl": "ASSETS.FIELD_OPERATOR.SUBMIT_FIELD_OPERATOR",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                            "type": "picture",
                            "label": "ASSETS.MISC.PICTURE_LABEL",
                            "val": "",
                            "class": "pictureObjContainer",
                            "name": "pic"
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.NAME_LABEL",
                            "val": "",
                            "name": "name",
                            "isRequired": true
                        }, {
                            "type": "text",
                            "label": "ASSETS.FIELD_OPERATOR.LICENSE_NUMBER_LABEL",
                            "val": "SG-279-8891",
                            "name": "licenseNumber",
                            "isRequired": true
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.FIELD_OPERATOR.PHONE_NUMBER_LABEL",
                            "name": "phoneNumber",
                            "class": "",
                            "isRequired": false
                        }, {
                            "type": "twoRadioBtn",
                            "label": "ASSETS.FIELD_OPERATOR.ROLE_LABEL",
                            "val": "",
                            "name": "role",
                            "contents": [{
                                "label": "ASSETS.FIELD_OPERATOR.OPERATOR_LABEL",
                                "val": "operator",
                                "isSelected": false
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.DRIVER_LABEL",
                                "val": "driver",
                                "isSelected": true
                            }],
                            "isRequired": true
                        }],
                        [{
                            "type": "table",
                            "label": "ASSETS.FIELD_OPERATOR.WORKING_HOURS_LABEL",
                            "name": "workingHours",
                            "headers": [{
                                "label": "COMMON.DAY_LABEL",
                                "class": "dayColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.START_TIME_LABEL",
                                "class": "startTimeColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.END_TIME_LABEL",
                                "class": "endTimeColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_START_LABEL",
                                "class": "breakStartColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_END_LABEL",
                                "class": "breakEndColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_DURATION_LABEL",
                                "class": "breakDurationColContainer"
                            }],
                            "contents": [{
                                "day": "COMMON.DAYS.MONDAY_SHORT_LABEL",
                                "startTime": "10:00",
                                "endTime": "17:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "monday"
                            }, {
                                "day": "COMMON.DAYS.TUESDAY_SHORT_LABEL",
                                "startTime": "09:00",
                                "endTime": "18:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "tuesday"
                            }, {
                                "day": "COMMON.DAYS.WEDNESDAY_SHORT_LABEL",
                                "startTime": "10:00",
                                "endTime": "18:00",
                                "breakStart": "14:00",
                                "breakEnd": "16:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "wednesday"
                            }, {
                                "day": "COMMON.DAYS.THURSDAY_SHORT_LABEL",
                                "startTime": "09:00",
                                "endTime": "17:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "thursday"
                            }, {
                                "day": "COMMON.DAYS.FRIDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "11:00",
                                "breakEnd": "13:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "friday"
                            }, {
                                "day": "COMMON.DAYS.SATURDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "13:00",
                                "breakEnd": "15:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "saturday"
                            }, {
                                "day": "COMMON.DAYS.SUNDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "sunday"
                            }]
                        }],
                        [{
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": ""
                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "FO working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "FO not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "FO working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "FO not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                };
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })

            it('expect to validate on picture field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.phoneNumber = {
                    test: {
                        countryCode: "300",
                        number: "10000000"
                    }
                };
                isolatedScope.formObj = {
                    "type": "fieldOperator",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.FIELD_OPERATOR.EDIT_FIELD_OPERATOR",
                    "submitFormBtnLbl": "ASSETS.FIELD_OPERATOR.SUBMIT_FIELD_OPERATOR",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                            "type": "picture",
                            "label": "ASSETS.MISC.PICTURE_LABEL",
                            "val": "",
                            "class": "pictureObjContainer",
                            "name": "pic",
                            isRequired: true
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.NAME_LABEL",
                            "val": "Abbie Mueller",
                            "name": "name",
                            "isRequired": true
                        }, {
                            "type": "text",
                            "label": "ASSETS.FIELD_OPERATOR.LICENSE_NUMBER_LABEL",
                            "val": "SG-279-8891",
                            "name": "licenseNumber",
                            "isRequired": true
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.FIELD_OPERATOR.PHONE_NUMBER_LABEL",
                            "name": "phoneNumber",
                            "class": "",
                            "isRequired": false
                        }, {
                            "type": "twoRadioBtn",
                            "label": "ASSETS.FIELD_OPERATOR.ROLE_LABEL",
                            "val": "",
                            "name": "role",
                            "contents": [{
                                "label": "ASSETS.FIELD_OPERATOR.OPERATOR_LABEL",
                                "val": "operator",
                                "isSelected": false
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.DRIVER_LABEL",
                                "val": "driver",
                                "isSelected": true
                            }],
                            "isRequired": true
                        }],
                        [{
                            "type": "table",
                            "label": "ASSETS.FIELD_OPERATOR.WORKING_HOURS_LABEL",
                            "name": "workingHours",
                            "headers": [{
                                "label": "COMMON.DAY_LABEL",
                                "class": "dayColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.START_TIME_LABEL",
                                "class": "startTimeColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.END_TIME_LABEL",
                                "class": "endTimeColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_START_LABEL",
                                "class": "breakStartColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_END_LABEL",
                                "class": "breakEndColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_DURATION_LABEL",
                                "class": "breakDurationColContainer"
                            }],
                            "contents": [{
                                "day": "COMMON.DAYS.MONDAY_SHORT_LABEL",
                                "startTime": "10:00",
                                "endTime": "17:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "monday"
                            }, {
                                "day": "COMMON.DAYS.TUESDAY_SHORT_LABEL",
                                "startTime": "09:00",
                                "endTime": "18:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "tuesday"
                            }, {
                                "day": "COMMON.DAYS.WEDNESDAY_SHORT_LABEL",
                                "startTime": "10:00",
                                "endTime": "18:00",
                                "breakStart": "14:00",
                                "breakEnd": "16:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "wednesday"
                            }, {
                                "day": "COMMON.DAYS.THURSDAY_SHORT_LABEL",
                                "startTime": "09:00",
                                "endTime": "17:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "thursday"
                            }, {
                                "day": "COMMON.DAYS.FRIDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "11:00",
                                "breakEnd": "13:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "friday"
                            }, {
                                "day": "COMMON.DAYS.SATURDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "13:00",
                                "breakEnd": "15:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "saturday"
                            }, {
                                "day": "COMMON.DAYS.SUNDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "sunday"
                            }]
                        }],
                        [{
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": ""
                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "FO working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "FO not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "FO working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "FO not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                };
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })

            it('expect to validate on notes field', function () {
                spyOn(isolatedScope, "submitForm").and.callThrough();
                isolatedScope.misc.notesList = null;
                isolatedScope.formObj = {
                    "type": "fieldOperator",
                    "dataId": "10000",
                    "isEdit": true,
                    "header": "ASSETS.FIELD_OPERATOR.EDIT_FIELD_OPERATOR",
                    "submitFormBtnLbl": "ASSETS.FIELD_OPERATOR.SUBMIT_FIELD_OPERATOR",
                    "phoneNumber": {
                        "contractorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        },
                        "contractSupervisorPhoneNumber": {
                            "countryCode": "65",
                            "countryCode": "123456789"
                        }
                    },
                    "formList": [
                        [{
                            "type": "picture",
                            "label": "ASSETS.MISC.PICTURE_LABEL",
                            "val": "",
                            "class": "pictureObjContainer",
                            "name": "pic",
                            isRequired: true
                        }, {
                            "type": "text",
                            "label": "ASSETS.MISC.NAME_LABEL",
                            "val": "Abbie Mueller",
                            "name": "name",
                            "isRequired": true
                        }, {
                            "type": "text",
                            "label": "ASSETS.FIELD_OPERATOR.LICENSE_NUMBER_LABEL",
                            "val": "SG-279-8891",
                            "name": "licenseNumber",
                            "isRequired": true
                        }, {
                            "type": "phoneNumber",
                            "label": "ASSETS.FIELD_OPERATOR.PHONE_NUMBER_LABEL",
                            "name": "phoneNumber",
                            "class": "",
                            "isRequired": false
                        }, {
                            "type": "twoRadioBtn",
                            "label": "ASSETS.FIELD_OPERATOR.ROLE_LABEL",
                            "val": "",
                            "name": "role",
                            "contents": [{
                                "label": "ASSETS.FIELD_OPERATOR.OPERATOR_LABEL",
                                "val": "operator",
                                "isSelected": false
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.DRIVER_LABEL",
                                "val": "driver",
                                "isSelected": true
                            }],
                            "isRequired": true
                        }],
                        [{
                            "type": "table",
                            "label": "ASSETS.FIELD_OPERATOR.WORKING_HOURS_LABEL",
                            "name": "workingHours",
                            "headers": [{
                                "label": "COMMON.DAY_LABEL",
                                "class": "dayColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.START_TIME_LABEL",
                                "class": "startTimeColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.END_TIME_LABEL",
                                "class": "endTimeColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_START_LABEL",
                                "class": "breakStartColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_END_LABEL",
                                "class": "breakEndColContainer"
                            }, {
                                "label": "ASSETS.FIELD_OPERATOR.BREAK_DURATION_LABEL",
                                "class": "breakDurationColContainer"
                            }],
                            "contents": [{
                                "day": "COMMON.DAYS.MONDAY_SHORT_LABEL",
                                "startTime": "10:00",
                                "endTime": "17:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "monday"
                            }, {
                                "day": "COMMON.DAYS.TUESDAY_SHORT_LABEL",
                                "startTime": "09:00",
                                "endTime": "18:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "tuesday"
                            }, {
                                "day": "COMMON.DAYS.WEDNESDAY_SHORT_LABEL",
                                "startTime": "10:00",
                                "endTime": "18:00",
                                "breakStart": "14:00",
                                "breakEnd": "16:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "wednesday"
                            }, {
                                "day": "COMMON.DAYS.THURSDAY_SHORT_LABEL",
                                "startTime": "09:00",
                                "endTime": "17:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "thursday"
                            }, {
                                "day": "COMMON.DAYS.FRIDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "11:00",
                                "breakEnd": "13:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "friday"
                            }, {
                                "day": "COMMON.DAYS.SATURDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "13:00",
                                "breakEnd": "15:00",
                                "breakDuration": 2,
                                "apiMappedDayName": "saturday"
                            }, {
                                "day": "COMMON.DAYS.SUNDAY_SHORT_LABEL",
                                "startTime": "07:00",
                                "endTime": "19:00",
                                "breakStart": "13:00",
                                "breakEnd": "14:00",
                                "breakDuration": 1,
                                "apiMappedDayName": "sunday"
                            }]
                        }],
                        [{
                            "type": "notes",
                            "label": "ASSETS.MISC.NOTES_LABEL",
                            "notesList": [],
                            "class": ""
                        }]
                    ],
                    "notesList": [{
                        "id": 10000,
                        "message": "FO working hour 1am-2pm",
                        "createdBy": null,
                        "createdAt": null
                    }, {
                        "id": 10001,
                        "message": "FO not working hour",
                        "createdBy": null,
                        "createdAt": null
                    }],
                    "misc": {
                        "notesList": [{
                            "id": 10000,
                            "message": "FO working hour 1am-2pm",
                            "createdBy": null,
                            "createdAt": null
                        }, {
                            "id": 10001,
                            "message": "FO not working hour",
                            "createdBy": null,
                            "createdAt": null
                        }],
                        "phoneNumber": {
                            "contractorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            },
                            "contractSupervisorPhoneNumber": {
                                "countryCode": "65",
                                "countryCode": "123456789"
                            }
                        },
                        "addressObj": {}
                    }
                }
                isolatedScope.submitFormCreated();
                expect(isolatedScope.submitForm).not.toHaveBeenCalled();
            })
        });
    });

    describe('clearNote', function () {

        it('expect clearNote to be defined', function () {
            expect(isolatedScope.clearNote).toBeDefined();
        });

        it('expect Note to be removed', function () {
            isolatedScope.misc.noteObj.notes = 'dummy';
            isolatedScope.clearNote();
            expect(isolatedScope.misc.noteObj.notes).toEqual("");
        })
    });

    describe('clearZoneInfo', function () {

        it('expect clearZoneInfo to be defined', function () {
            expect(isolatedScope.clearZoneInfo).toBeDefined();
        });

        it('expect zone info to be clear', function () {
            isolatedScope.misc.zoneModalObj.name = "dummy";
            isolatedScope.misc.zoneModalObj.description = "dummy";
            isolatedScope.clearZoneInfo();
            expect(isolatedScope.misc.zoneModalObj.name).toEqual("");
            expect(isolatedScope.misc.zoneModalObj.description).toEqual("");
        })
    });

    describe('removeNotes', function () {

        it('expect removeNotes to be defined', function () {
            expect(isolatedScope.removeNotes).toBeDefined();
        });

        it('expect alert modal to be called', function () {
            isolatedScope.misc.notesList = ["dummy"];
            isolatedScope.removeNotes(0);
            expect(cmnSvc.openModal).toHaveBeenCalledWith('alert', undefined, jasmine.any(Object));
        })
    });

    describe('addNotes', function () {

        it('expect addNotes to be defined', function () {
            expect(isolatedScope.removeNotes).toBeDefined();
        });

        it('expect notes to be added', function () {
            isolatedScope.misc.notesList = ["dummy"];
            isolatedScope.misc.noteObj.notes = "dummy2";
            isolatedScope.addNotes();
            expect(isolatedScope.misc.notesList.length).toEqual(2);
        })
    });

    describe('selectRadioBtn', function () {

        it('expect selectRadioBtn to be defined', function () {
            expect(isolatedScope.selectRadioBtn).toBeDefined();
        });

        describe('when user clicks on radio button', function () {

            it('expect Radio btn to be selected', function () {
                isolatedScope.formObj.formList = [
                    [{
                        name: "dummy",
                        contents: [{
                            val: "x"
                        }]
                    }]
                ];
                isolatedScope.selectRadioBtn("dummy", "x");
                expect(isolatedScope.formObj.formList[0][0].contents[0].isSelected).toEqual(true);
            })

            it('expect Radio btn to be deselected', function () {
                isolatedScope.formObj.formList = [
                    [{
                        name: "dummy",
                        contents: [{
                            val: "x"
                        }]
                    }]
                ];
                isolatedScope.selectRadioBtn("dummy", "y");
                expect(isolatedScope.formObj.formList[0][0].contents[0].isSelected).toEqual(false);
            })
        });
    });

    describe('isEmptyValidation', function () {

        it('expect isEmptyValidation to be defined', function () {
            expect(isolatedScope.isEmptyValidation).toBeDefined();
        });

        it('expect object to be validate and return false for valid object', function () {
            isolatedScope.submitButtonClicked = true;
            expect(isolatedScope.isEmptyValidation("dummy")).toEqual(false);
        })

        it('expect object to be validate and return true for nonempty validation', function () {
            isolatedScope.submitButtonClicked = true;
            expect(isolatedScope.isEmptyValidation(undefined)).toEqual(true);
        })
    });

    describe('isValidMobile', function () {

        it('expect isValidMobile to be defined', function () {
            expect(isolatedScope.isValidMobile).toBeDefined();
        });

        it('expect mobile no to be validated if correct', function () {
            isolatedScope.submitButtonClicked = true;
            expect(isolatedScope.isValidMobile("12345678")).toEqual(false);
        })

        it('expect mobile no to be validated if incorrect', function () {
            isolatedScope.submitButtonClicked = true;
            expect(isolatedScope.isValidMobile("123")).toEqual(true);
        })
    });

    describe('isEmptyCheckBoxValidation', function () {

        it('expect isEmptyCheckBoxValidation to be defined', function () {
            expect(isolatedScope.isEmptyCheckBoxValidation).toBeDefined();
        });

        it('expect to validate any check box to be selected', function () {
            isolatedScope.submitButtonClicked = true;
            var checkBoxList = [{
                val: 1
            }, {
                val: 2,
                isSelected: true
            }]
            expect(isolatedScope.isEmptyCheckBoxValidation(checkBoxList)).toEqual(false);
        })

        it('expect to validate none of check boxes is selected', function () {
            isolatedScope.submitButtonClicked = true;
            var checkBoxList = [{
                val: 1
            }, {
                val: 2,
            }]
            expect(isolatedScope.isEmptyCheckBoxValidation(checkBoxList)).toEqual(true);
        })
    });

    describe('saveZoneData', function () {

        it('expect saveZoneData to be defined', function () {
            expect(isolatedScope.saveZoneData).toBeDefined();
        });

        it('expect saveZoneData need to saved', function () {
            isolatedScope.misc.zoneModalObj.name = "test";
            isolatedScope.misc.zoneModalObj.description = "test";
            isolatedScope.misc.zoneModalObj.geometry = [
                [11543711.10419803, 161349.01208147145],
                [11546921.459386006, 160355.33071376415],
                [11544857.659622306, 158520.84203491992],
                [11543711.10419803, 161349.01208147145]
            ];
            isolatedScope.saveZoneData();
            isolatedScope.$digest();
            expect(cmnSvc.openModal).toHaveBeenCalledWith('success', undefined, jasmine.any(Object));
        })
    });
});
