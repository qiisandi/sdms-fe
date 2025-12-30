'use strict';
(function () {
    describe('ehtDetailController', function () {
        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var cmnSvc, sessionSvc, evntSvc, rootSvc, translationHelper, httpSvc, svc, $scope, $translate, $stateParams, $controller, $injector, $q, $rootScope, vm;

        /* ======================================== Global var definition  ==================================================== */
        var foObj, responseObj, hasErrors = false,
            formDirectiveObj;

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
                
                $provide.service('rootService', function () {
                    var goToPage = jasmine.createSpy('goToPage').and.callFake(function (stateName) {
                        return stateName;
                    });

                    return {
                        goToPage: goToPage
                    }
                });

                $provide.service('eventsService', function () {
                    var event_stateModified = jasmine.createSpy('event_stateModified').and.callThrough();
                    var on_pageContentChange = jasmine.createSpy('on_pageContentChange ').and.callThrough();

                    return {
                        event_stateModified: event_stateModified,
                        on_pageContentChange: on_pageContentChange
                    }
                });

                $provide.service('commonService', function () {
                    var loadingMode = jasmine.createSpy('loadingMode').and.callThrough();

                    var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                        if (obj == null || obj == undefined)
                            return false;
                        else
                            return true;
                    });

                    var openModal = jasmine.createSpy('openModal').and.callFake(function (modalName, modalObj, dataObj) {
                        return;
                    });

                    var resizeMap = jasmine.createSpy('resizeMap').and.callFake(function () {
                        return;
                    });
                    
                    var isPotrait = jasmine.createSpy('isPotrait').and.callFake(function (imgUri) {
                        return $q.when(true);
                    });

                    return {
                        isObjPresent: isObjPresent,
                        loadingMode: loadingMode,
                        openModal: openModal,
                        resizeMap: resizeMap,
                        isPotrait: isPotrait
                    };
                });

                $provide.service('ehtService', function ($q) {
                    var eht = {};
                    var ehtRespObj = {
                        "id": 1,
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
                        "tags": [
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

                    var ehtUpdatedSuccessResp = {
                        "status": "OK",
                        "message": "Eht was successfully Updated.",
                        "data": null
                    };

                    var getEhtByIdSvc = jasmine.createSpy('getEhtByIdSvc').and.callFake(function () {
                        var responseObj = {};
                        if (!hasErrors) {
                            responseObj.status = "OK";
                            responseObj.message = null;
                            responseObj.data = ehtRespObj;
                            return $q.when(responseObj);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Validation error occurred";
                            return $q.reject(responseObj);
                        }
                    });

                    var updateEhtSvc = jasmine.createSpy('updateEhtSvc').and.callFake(function () {
                        var responseObj = {};
                        if (!hasErrors) {
                            return $q.when(ehtUpdatedSuccessResp);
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
            })
            module('eht');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_$injector_) {
            $injector = _$injector_;
        }));

        /* ======================================== Specs  ==================================================== */
        describe('Eht details view controller', function () {
            beforeEach(function (done) {
                var _$stateParams_ = {
                    dataId: 1
                };

                formDirectiveObj = {
                    "id": 1,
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
                            "message": "Eht working hour 1am-2am",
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
                    "tags": [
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

                sessionSvc = $injector.get('sessionService');
                rootSvc = $injector.get('rootService');
                cmnSvc = $injector.get('commonService');
                evntSvc = $injector.get('eventsService');
                svc = $injector.get('ehtService');
                $q = $injector.get('$q');
                $rootScope = $injector.get('$rootScope');
                $scope = $rootScope.$new();
                $controller = $injector.get('$controller');


                vm = $controller('ehtDetailController', {
                    $scope: $scope,
                    $stateParams: _$stateParams_
                });

                svc.eht[_$stateParams_.dataId] = formDirectiveObj;
                $scope.$digest();

                done();
            });

            it('expect to call getEhtByIdSvc', function () {
                expect(svc.getEhtByIdSvc).toHaveBeenCalled();
            });

            it('expect to call event state modified', function () {
                expect(evntSvc.event_stateModified).toHaveBeenCalledWith(5, jasmine.any(Object));
            });

            it('expect vm.ehtDetail object to be populated with eht data', function (done) {
                expect(vm.ehtDetail.name).toEqual(formDirectiveObj.name);
                expect(vm.ehtDetail.availability).toEqual(formDirectiveObj.availability);
                expect(vm.ehtDetail.unavailabilityStart).toEqual(formDirectiveObj.unavailabilityStart);
                expect(vm.ehtDetail.unavailabilityEnd).toEqual(formDirectiveObj.unavailabilityEnd);
                expect(vm.ehtDetail.contractor).toEqual(formDirectiveObj.contractor);
                expect(vm.ehtDetail.contractorNumber).toEqual(formDirectiveObj.contractorNumber);
                expect(vm.ehtDetail.contractStartDate).toEqual(formDirectiveObj.contractStartDate);
                expect(vm.ehtDetail.contractEndDate).toEqual(formDirectiveObj.contractEndDate);
                expect(vm.ehtDetail.contractSupervisor).toEqual(formDirectiveObj.contractSupervisor);
                expect(vm.ehtDetail.contractSupervisorPhoneNumber).toEqual(formDirectiveObj.contractSupervisorPhoneNumber);
                expect(vm.ehtDetail.status).toEqual(formDirectiveObj.status);
                expect(vm.ehtDetail.notes.length).toEqual(formDirectiveObj.notes.length);
                expect(vm.ehtDetail.tags.length).toEqual(formDirectiveObj.tags.length);
                expect(vm.ehtDetail.mevs.length).toEqual(formDirectiveObj.mevs.length);
                done();
            });

            describe('editEht', function () {
                it('expect it to be defined', function () {
                    expect(vm.editEht).toBeDefined();
                });

                it('expect to goto edit eht page', function (done) {
                    vm.editEht();
                    expect(rootSvc.goToPage).toHaveBeenCalledWith('root.edit_eht', undefined, 1, 1, true);
                    done();
                });
            });
        });

        describe('when EHT details are already loaded in ehtService', function () {
            beforeEach(function (done) {
                var _$stateParams_ = {
                    dataId: 1
                };

                formDirectiveObj = {
                    "id": 1,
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
                            "message": "Eht working hour 1am-2am",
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
                    "tags": [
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

                rootSvc = $injector.get('rootService');
                cmnSvc = $injector.get('commonService');
                evntSvc = $injector.get('eventsService');
                svc = $injector.get('ehtService');
                $q = $injector.get('$q');
                $rootScope = $injector.get('$rootScope');
                $scope = $rootScope.$new();
                $controller = $injector.get('$controller');

                svc.eht[_$stateParams_.dataId] = formDirectiveObj;

                vm = $controller('ehtDetailController', {
                    $scope: $scope,
                    $stateParams: _$stateParams_
                });

                $scope.$digest();
                done();
            });

            it('expect not to call getEhtByIdSvc', function (done) {
                expect(svc.getEhtByIdSvc).not.toHaveBeenCalled();
                done();
            });

            it('expect to call event state modified', function () {
                expect(evntSvc.event_stateModified).toHaveBeenCalledWith(5, jasmine.any(Object));
            });

            it('expect vm.ehtDetail object to be populated with eht data', function (done) {
                expect(vm.ehtDetail.name).toEqual(formDirectiveObj.name);
                expect(vm.ehtDetail.availability).toEqual(formDirectiveObj.availability);
                expect(vm.ehtDetail.unavailabilityStart).toEqual(formDirectiveObj.unavailabilityStart);
                expect(vm.ehtDetail.unavailabilityEnd).toEqual(formDirectiveObj.unavailabilityEnd);
                expect(vm.ehtDetail.contractor).toEqual(formDirectiveObj.contractor);
                expect(vm.ehtDetail.contractorNumber).toEqual(formDirectiveObj.contractorNumber);
                expect(vm.ehtDetail.contractStartDate).toEqual(formDirectiveObj.contractStartDate);
                expect(vm.ehtDetail.contractEndDate).toEqual(formDirectiveObj.contractEndDate);
                expect(vm.ehtDetail.contractSupervisor).toEqual(formDirectiveObj.contractSupervisor);
                expect(vm.ehtDetail.contractSupervisorPhoneNumber).toEqual(formDirectiveObj.contractSupervisorPhoneNumber);
                expect(vm.ehtDetail.status).toEqual(formDirectiveObj.status);
                expect(vm.ehtDetail.notes.length).toEqual(formDirectiveObj.notes.length);
                expect(vm.ehtDetail.tags.length).toEqual(formDirectiveObj.tags.length);
                expect(vm.ehtDetail.mevs.length).toEqual(formDirectiveObj.mevs.length);
                done();
            });
        });
    });
})();
