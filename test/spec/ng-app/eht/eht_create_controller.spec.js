'use strict';
(function () {
    describe('ehtCreateController', function () {
        
        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var vm, sessionSvc, cmnSvc, $q, $rootScope, eventsService, rootService, translationHelper, scope, $translate, $stateParams, _$stateParams_, $controller, $injector, ehtService, assetService;

        /* ======================================== Global var definition  ==================================================== */
        var eht = {}, responseObj, hasErrors = false, getEhtbyIdSvcResp, formDirectiveObj;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {
            module(function ($provide) {

                $provide.service('sessionService', function() {

                    var stateObj = {
                        leftMenuItems: [],
                        leftSideMenuStates: {},
                        toOpenTab: {}
                    };
                    
                    var permissionObj = {
                        permissions: {

                        }
                    };
                    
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
                        getStateObj: getStateObj,
                        authenticateSession: authenticateSession,
                        isUserLoggedIn: isUserLoggedIn,
                        userData: permissionObj
                    };
                });
                
                $provide.service('eventsService', function () {
                    var event_stateModified = jasmine.createSpy('event_stateModified').and.callThrough();

                    return {
                        event_stateModified: event_stateModified
                    }
                });

                $provide.service('rootService', function () {
                    var goToPage = jasmine.createSpy('goToPage').and.callFake(function (stateName) {
                        return stateName;
                    });

                    return {
                        goToPage: goToPage
                    }
                });

                $provide.service('assetService', function () {
                    var ehtsList = [{
                            "id": 10020,
                            "name": "Satyaki EHT2",
                            "imageUrl": null,
                            "status": 1,
                            "company": {
                                "id": 10000,
                                "name": "Quantum Inventions Development Center"
                            },
                            "mevs": null
                        },
                        {
                            "id": 10040,
                            "name": "Satyaki EHT3",
                            "imageUrl": null,
                            "status": 1,
                            "company": {
                                "id": 10000,
                                "name": "Quantum Inventions Development Center"
                            },
                            "mevs": {
                                "id": 10022,
                                "name": "vehicle_SUV"
                            }
                        },
                    ];
                    var getEhtsSvc = jasmine.createSpy('getEhtsSvc').and.callFake(function () {
                        return $q.when(ehtsList);
                    });

                    return {
                        getEhtsSvc: getEhtsSvc,
                    };
                });

                $provide.service('ehtService', function ($q) {
                    getEhtbyIdSvcResp = {
                        "id": 3,
                        "name": "Satyaki EHT17",
                        "imageUrl": null,
                        "availability": true,
                        "unavailabilityStart": 1488344665,
                        "unavailabilityEnd": 1488344665,
                        "contractor": "Mohit",
                        "contractorNumber": "65-94561230",
                        "contractStartDate": 1488344665,
                        "contractEndDate": 1488344665,
                        "contractSupervisor": "Arun",
                        "contractSupervisorPhoneNumber": "65-76541230",
                        "status": true,
                        "notes": [
                            {
                                "id": 12,
                                "message": "Eht working hour 1am-2pm",
                                "createdBy": "Satyaki",
                                "createdAt": 1479280938
                            },
                            {
                                "id": 13,
                                "message": "Eht not working hour",
                                "createdBy": "Satyaki",
                                "createdAt": 1479279109
                            },
                            {
                                "id": 14,
                                "message": "Eht working hour 10am-2pm",
                                "createdBy": "Satyaki",
                                "createdAt": 1479279109
                            }
                        ],
                        "ehtGroups": [
                            {
                                "id": 3,
                                "name": "eht tag"
                            }
                        ],
                        "mevs": [
                            {
                                "id": 1,
                                "name": "vehicle 1"
                            },
                            {
                                "id": 2,
                                "name": "vehicle 2"
                            }
                        ]
                    };
                    
                    var updateEhtSvcResp = {
                        "status": "OK",
                        "message": "Eht was successfully Updated.",
                        "data": null
                    };
                    
                    var getEhtByIdSvc = jasmine.createSpy('getEhtByIdSvc').and.callFake(function () {
                        ehtService.eht[_$stateParams_.dataId] = getEhtbyIdSvcResp;
                        return $q.when(getEhtbyIdSvcResp);
                    });

                    var updateEhtSvc = jasmine.createSpy('updateEhtSvc').and.callFake(function () {
                        responseObj = {};
                        if (!hasErrors) {
                            return $q.when(updateEhtSvcResp);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Validation error occurred";
                            return $q.reject(responseObj);
                        }
                    });

                    return {
                        eht: eht,
                        getEhtByIdSvc: getEhtByIdSvc,
                        updateEhtSvc: updateEhtSvc
                    };
                });

                $provide.provider('translationHelper', function () {
                    var get = function () {
                        return this
                    };

                    var getTranslationType = jasmine.createSpy('getTranslationType').and.callThrough();

                    return {
                        $get: get,
                        getTranslationType: getTranslationType
                    }
                });

                $provide.service('commonService', function () {
                    var loadingMode = jasmine.createSpy('loadingMode').and.callThrough();
                    
                    var parsePhoneNumber = jasmine.createSpy('parsePhoneNumber').and.callThrough();

                    var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                        if (obj == null || obj == undefined)
                            return false;
                        else
                            return true;
                    });

                    var openModal = jasmine.createSpy('openModal').and.callFake(function (modalName, modalObj, dataObj) {
                        return;
                    });
                    
                    var processErrorAndShowModal = jasmine.createSpy('processErrorAndShowModal').and.callFake(function (err) {
                        openModal();
                    });
                    
                    var getPhoneNumberWithoutCountryCode = jasmine.createSpy('getPhoneNumberWithoutCountryCode').and.callThrough();

                    return {
                        isObjPresent: isObjPresent,
                        loadingMode: loadingMode,
                        openModal: openModal,
                        processErrorAndShowModal: processErrorAndShowModal,
                        parsePhoneNumber: parsePhoneNumber,
                        getPhoneNumberWithoutCountryCode: getPhoneNumberWithoutCountryCode
                    };
                });

                $provide.service('httpRequestService', function ($q) {
                    var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken, idOnUrl) {
                        responseObj = {
                            status: "OK",
                            message: null,
                            data: {}
                        };

                        if (apiObjKey == 'get_this_field_operator') {
                            responseObj.data = fieldOperator;
                            return $q.when(responseObj);
                        } else if (apiObjKey == 'update_field_operator') {
                            if (!hasErrors) {
                                responseObj.message = "Field Operator was successfully Updated.";
                                responseObj.data = null;

                                return $q.when(responseObj);
                            } else if (hasErrors) {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = errorMissingArguments;

                                return $q.reject(responseObj);
                            }
                        } else {
                            return $q.reject('Error');
                        }
                    });
                    return {
                        http: http
                    };
                });
            });
            module('eht');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_$injector_) {
            $injector = _$injector_;
        }));
        
        beforeEach(function (done) {

            var _$translate_ = {
                use: jasmine.createSpy('$translate.use')
            };
            _$stateParams_ = {
                dataId: 3,
                isEdit: true
            };
            translationHelper = $injector.get('translationHelper');
            sessionSvc = $injector.get('sessionService');
            eventsService = $injector.get('eventsService');
            assetService = $injector.get('assetService');
            $translate = $injector.get('$translate');
            rootService = $injector.get('rootService');
            cmnSvc = $injector.get('commonService');
            ehtService = $injector.get('ehtService');
            $q = $injector.get('$q');
            $rootScope = $injector.get('$rootScope');
            $controller = $injector.get('$controller');
            scope = $rootScope.$new();

            vm = $controller('ehtCreateController', {
                $scope: scope,
                $stateParams : _$stateParams_
            });
            
            scope.$digest();

            done();
        });
        
        
        /* ======================================== Specs  ==================================================== */
        describe('createNewEht', function () {
            beforeEach(function () {
                jasmine.clock().install();
                formDirectiveObj = {
                    "id": 3,
                    "name": "Satyaki EHT17",
                    "imageUrl": null,
                    "availability": true,
                    "unavailabilityStart": 1488344665,
                    "unavailabilityEnd": 1488344665,
                    "contractor": "Mohit",
                    "contractorNumber": "65-94561230",
                    "contractStartDate": 1488344665,
                    "contractEndDate": 1488344665,
                    "contractSupervisor": "Arun",
                    "contractSupervisorPhoneNumber": "76541230",
                    "status": true,
                    "notes": [
                        {
                            "id": 12,
                            "message": "Eht working hour 1am-2pm",
                            "createdBy": "Satyaki",
                            "createdAt": 1479280938
                        },
                        {
                            "id": 13,
                            "message": "Eht not working hour",
                            "createdBy": "Satyaki",
                            "createdAt": 1479279109
                        },
                        {
                            "id": 14,
                            "message": "Eht working hour 10am-2pm",
                            "createdBy": "Satyaki",
                            "createdAt": 1479279109
                        }
                    ],
                    "ehtGroups": [
                        {
                            "id": 3,
                            "name": "eht tag"
                        }
                    ],
                    "mevs": [
                        {
                            "id": 1,
                            "name": "vehicle 1"
                        },
                        {
                            "id": 2,
                            "name": "vehicle 2"
                        }
                    ]
                };
            });
            
            afterEach(function () {
                jasmine.clock().uninstall();
            });
            
            it('expect to be defined',function(){
                expect(vm.createNewEht).toBeDefined();
            });
            
            it('expect edit mode to be enabled', function (done) {
                expect(ehtService.eht[3].isEdit).toEqual(true);
                expect(vm.formObj.isEdit).toEqual(true);
                done();
            });
            
            it('expect ehtDetail to be defined', function () {
                expect(vm.misc.ehtDetail).toBeDefined();
            });
            
            it('expect html form elements not to be empty', function() {
                expect(vm.formObj.formList.length).not.toEqual(0);
            });
            
            it('expect eht details to be populated', function (done) {
                expect(vm.misc.ehtDetail.name).toEqual(getEhtbyIdSvcResp.name);
                expect(vm.misc.ehtDetail.availability).toEqual(getEhtbyIdSvcResp.availability);
                expect(vm.misc.ehtDetail.unavailabilityStart).toEqual(getEhtbyIdSvcResp.unavailabilityStart);
                expect(vm.misc.ehtDetail.unavailabilityEnd).toEqual(getEhtbyIdSvcResp.unavailabilityEnd);
                expect(vm.misc.ehtDetail.contractor).toEqual(getEhtbyIdSvcResp.contractor);
                expect(vm.misc.ehtDetail.contractorNumber).toEqual(getEhtbyIdSvcResp.contractorNumber);
                expect(vm.misc.ehtDetail.contractStartDate).toEqual(getEhtbyIdSvcResp.contractStartDate);
                expect(vm.misc.ehtDetail.contractEndDate).toEqual(getEhtbyIdSvcResp.contractEndDate);
                expect(vm.misc.ehtDetail.contractSupervisor).toEqual(getEhtbyIdSvcResp.contractSupervisor);
                expect(vm.misc.ehtDetail.contractSupervisorPhoneNumber).toEqual(getEhtbyIdSvcResp.contractSupervisorPhoneNumber);
                expect(vm.misc.ehtDetail.status).toEqual(getEhtbyIdSvcResp.status);
                expect(vm.misc.ehtDetail.notes.length).toEqual(getEhtbyIdSvcResp.notes.length);
                expect(vm.misc.ehtDetail.ehtGroups.length).toEqual(getEhtbyIdSvcResp.ehtGroups.length);
                expect(vm.misc.ehtDetail.mevs.length).toEqual(getEhtbyIdSvcResp.mevs.length);
                done();
            });
            
            it('expect eht update api to be successful and navigate to eht details tab', function (done) {
                vm.createNewEht(formDirectiveObj);
                vm.formObj.dataId = 3;
                jasmine.clock().tick(1001);
                $rootScope.$digest();
                expect(rootService.goToPage).toHaveBeenCalledWith('root.eht_detail', 1, 3, vm.formObj.dataId, true);
                done();
            });
            
            it('expect eht update api to be successful when eht optional attributes are null', function (done) {
                formDirectiveObj.notes = null;
                formDirectiveObj.ehtGroups = null;
                formDirectiveObj.unavailabilityStart = null;
                formDirectiveObj.unavailabilityEnd = null;
                formDirectiveObj.availability = null;
                
                vm.createNewEht(formDirectiveObj);
                vm.formObj.dataId = 3;
                jasmine.clock().tick(1001);
                $rootScope.$digest();
                expect(rootService.goToPage).toHaveBeenCalledWith('root.eht_detail', 1, 3, vm.formObj.dataId, true);
                done();
            });
            
            it('expect to call getEhtByIdSvc with data id', function (done) {
                $rootScope.$digest();
                expect(ehtService.getEhtByIdSvc).toHaveBeenCalledWith(3);
                done();
            });
            
            describe('when api returns error', function () {
                it('expect eht update api to fail and show error modal', function (done) {
                    hasErrors = true;
                    vm.createNewEht(formDirectiveObj);
                    vm.formObj.dataId = 3;
                    jasmine.clock().tick(1001);
                    $rootScope.$digest();
                    expect(cmnSvc.processErrorAndShowModal).toHaveBeenCalledWith(jasmine.any(Object));
                    done();
                });
            });
        });
    });
})();