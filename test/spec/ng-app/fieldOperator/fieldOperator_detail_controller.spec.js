'use strict';
(function () {
    describe('fieldOperatorDetailController', function () {

        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var sessionSvc, cmnSvc, evntSvc, jobSvc, rootSvc, svc, tagSvc, $timeout, $q, $rootScope, $scope, $controller, $injector, vm;

        /* ======================================== Global var definition  ==================================================== */
        var responseObj = {},
            hasErrors = false,
            formDirectiveObj, fieldOperator = {};

        beforeEach(function () {
            module(function ($provide) {

                $provide.service('sessionService', function () {

                    var stateObj = {
                        leftMenuItems: [],
                        leftSideMenuStates: {},
                        toOpenTab: {}
                    };

                    var permissionObj = {
                        permissions: {

                        }
                    };

                    var getStateObj = jasmine.createSpy('getStateObj').and.callFake(function () {
                        return stateObj;
                    });

                    var authenticateSession = jasmine.createSpy('authenticateSession').and.callFake(function () {
                        console.log('authenticated session');
                    });

                    var isUserLoggedIn = jasmine.createSpy('isUserLoggedIn').and.callFake(function () {
                        return true;
                    })

                    return {
                        getStateObj: getStateObj,
                        authenticateSession: authenticateSession,
                        isUserLoggedIn: isUserLoggedIn,
                        userData: permissionObj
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

                    var getUUID = jasmine.createSpy('getUUID').and.callThrough();

                    var getEpochTimeInMs = jasmine.createSpy('getEpochTimeInMs').and.callThrough();

                    var isPotrait = jasmine.createSpy('isPotrait').and.callFake(function (imgUri) {
                        return $q.when(true);
                    });

                    return {
                        isObjPresent: isObjPresent,
                        loadingMode: loadingMode,
                        openModal: openModal,
                        resizeMap: resizeMap,
                        getEpochTimeInMs: getEpochTimeInMs,
                        getUUID: getUUID,
                        isPotrait: isPotrait
                    };
                });

                $provide.service('fieldOperatorService', function ($q) {
                    var fieldOperatorResp = {
                        "name": "FO0 110001100",
                        "licenseNumber": "SG02 A1452",
                        "role": "driver",
                        "contractor": "Mohit",
                        "contractorNumber": "65-94561230",
                        "contractStartDate": 1488344665,
                        "contractEndDate": 1488344665,
                        "contractSupervisor": "Arun",
                        "contractSupervisorPhoneNumber": "65-94661320",
                        "workingHours": [{
                            "day": "COMMON.DAYS.MONDAY_SHORT_LABEL",
                            "startTime": "10:00",
                            "endTime": "05:00",
                            "breakStart": "01:00",
                            "breakEnd": "02:00",
                            "breakDuration": 1,
                            "apiMappedDayName": "monday",
                            }, {
                            "day": "COMMON.DAYS.TUESDAY_SHORT_LABEL",
                            "startTime": "09:00",
                            "endTime": "06:00",
                            "breakStart": "01:00",
                            "breakEnd": "02:00",
                            "breakDuration": 1,
                            "apiMappedDayName": "tuesday",
                            }, {
                            "day": "COMMON.DAYS.WEDNESDAY_SHORT_LABEL",
                            "startTime": "10:00",
                            "endTime": "06:00",
                            "breakStart": "02:00",
                            "breakEnd": "04:00",
                            "breakDuration": 2,
                            "apiMappedDayName": "wednesday",
                            }, {
                            "day": "COMMON.DAYS.THURSDAY_SHORT_LABEL",
                            "startTime": "09:00",
                            "endTime": "05:00",
                            "breakStart": "01:00",
                            "breakEnd": "02:00",
                            "breakDuration": 1,
                            "apiMappedDayName": "thursday",
                            }, {
                            "day": "COMMON.DAYS.FRIDAY_SHORT_LABEL",
                            "startTime": "07:00",
                            "endTime": "07:00",
                            "breakStart": "11:00",
                            "breakEnd": "01:00",
                            "breakDuration": 2,
                            "apiMappedDayName": "friday",
                            }, {
                            "day": "COMMON.DAYS.SATURDAY_SHORT_LABEL",
                            "startTime": "07:30",
                            "endTime": "07:00",
                            "breakStart": "01:00",
                            "breakEnd": "03:00",
                            "breakDuration": 2,
                            "apiMappedDayName": "saturday",
                            }, {
                            "day": "COMMON.DAYS.SUNDAY_SHORT_LABEL",
                            "startTime": "07:00",
                            "endTime": "07:00",
                            "breakStart": "01:00",
                            "breakEnd": "02:00",
                            "breakDuration": 1,
                            "apiMappedDayName": "sunday",
                        }],
                        "notes": [
                            {
                                "id": 7,
                                "message": "EHT not working hour"
                            }
                        ]
                    };

                    var foUpdatedSuccessResp = {
                        "status": "OK",
                        "message": "Field Operator was successfully Updated.",
                        "data": null
                    };

                    var getFieldOperatorByIdSvc = jasmine.createSpy('getFieldOperatorByIdSvc').and.callFake(function () {
                        return $q.when(fieldOperatorResp);
                    });

                    var updateFieldOperatorSvc = jasmine.createSpy('updateFieldOperatorSvc').and.callFake(function () {
                        responseObj = {};
                        if (!hasErrors) {
                            return $q.when(foUpdatedSuccessResp);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Validation error occurred";
                            return $q.reject(responseObj);
                        }
                    });

                    return {
                        fieldOperator: fieldOperator,
                        getFieldOperatorByIdSvc: getFieldOperatorByIdSvc,
                        updateFieldOperatorSvc: updateFieldOperatorSvc
                    };
                });

                $provide.service('eventsService', function () {
                    var event_stateModified = jasmine.createSpy('event_stateModified').and.callThrough();
                    var on_pageContentChange = jasmine.createSpy('on_pageContentChange').and.callThrough();

                    return {
                        event_stateModified: event_stateModified,
                        on_pageContentChange: on_pageContentChange
                    }
                });

                $provide.service('jobsService', function () {
                    // The values will change as per the BE implementation later
                    var codes = {
                        job: {
                            status: {
                                1000: 'STATUS_CODES.JOB.UNASSIGNED', // 'open'
                                2000: 'STATUS_CODES.JOB.ASSIGNED',
                                2010: 'accepted',
                                2020: 'rejected_by_field_operator',
                                2030: 'STATUS_CODES.JOB.JOB_STARTED', // 'in_progress'
                                2040: 'STATUS_CODES.JOB.COMPLETED', // 'closed'
                                2050: 'cancelled'
                            },
                            type: {
                                0: 'transfer',
                                1: 'disposal'
                            },
                            delayType: {
                                0: 'congestion',
                                1: 'accident',
                                2: 'closure',
                                3: 'breakdown'
                            }
                        },
                        task: {
                            status: {
                                1000: 'open',
                                3000: 'started',
                                3010: 'arrived_at_location',
                                3020: 'completed',
                                3030: 'cancelled'
                            }
                        }
                    };

                    return {
                        codes: codes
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

                $provide.service('tagsService', function ($q, commonService) {
                    var cmnSvc = commonService;
                    responseObj = {};
                    var addTagToXXX = jasmine.createSpy('addTagToXXX').and.callFake(function (type, data, id) {
                        var apiObjKey = '';
                        if (cmnSvc.isObjPresent(data) == false) {
                            data = [];
                        }

                        var obj = {
                            tags: JSON.stringify(data)
                        }

                        if (type == 'job') {
                            apiObjKey = 'add_new_tag_for_job';
                            return $q.when(responseObj);
                        } else if (type == 'user') {
                            apiObjKey = 'add_new_tag_for_user';
                            return $q.when(responseObj);
                        } else if (type == 'mev') {
                            apiObjKey = 'add_new_tag_for_mev';
                            return $q.when(responseObj);
                        }
                    });

                    var removeTagFromXXX = jasmine.createSpy('removeTagFromXXX').and.callFake(function (type, data, id) {
                        var apiObjKey = '';
                        if (cmnSvc.isObjPresent(data) == false) {
                            data = [];
                        }

                        var obj = {
                            tags: JSON.stringify(data)
                        }

                        if (type == 'job') {
                            apiObjKey = 'delete_tag_for_job';
                            return $q.when(responseObj);
                        } else if (type == 'user') {
                            apiObjKey = 'delete_tag_for_user';
                            return $q.when(responseObj);
                        } else if (type == 'mev') {
                            apiObjKey = 'delete_tag_for_mev';
                            return $q.when(responseObj);
                        }
                    });

                    return {
                        addTagToXXX: addTagToXXX,
                        removeTagFromXXX: removeTagFromXXX
                    }
                });
            });
            module('fieldOperator');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_$injector_) {
            $injector = _$injector_;
        }));

        describe('Field operator details view controller', function () {

            beforeEach(function (done) {
                formDirectiveObj = {
                    "name": "FO0 110001100",
                    "licenseNumber": "SG02 A1452",
                    "role": "driver",
                    "loginStatus": 1,
                    "contractor": "Mohit",
                    "contractorNumber": "65-94561230",
                    "contractStartDate": 1488344665,
                    "contractEndDate": 1488344665,
                    "contractSupervisor": "Arun",
                    "contractSupervisorPhoneNumber": "65-94661320",
                    "workingHours": [{
                        "day": "COMMON.DAYS.MONDAY_SHORT_LABEL",
                        "startTime": "10:00",
                        "endTime": "05:00",
                        "breakStart": "01:00",
                        "breakEnd": "02:00",
                        "breakDuration": 1,
                        "apiMappedDayName": "monday",
                        }, {
                        "day": "COMMON.DAYS.TUESDAY_SHORT_LABEL",
                        "startTime": "09:00",
                        "endTime": "06:00",
                        "breakStart": "01:00",
                        "breakEnd": "02:00",
                        "breakDuration": 1,
                        "apiMappedDayName": "tuesday",
                        }, {
                        "day": "COMMON.DAYS.WEDNESDAY_SHORT_LABEL",
                        "startTime": "10:00",
                        "endTime": "06:00",
                        "breakStart": "02:00",
                        "breakEnd": "04:00",
                        "breakDuration": 2,
                        "apiMappedDayName": "wednesday",
                        }, {
                        "day": "COMMON.DAYS.THURSDAY_SHORT_LABEL",
                        "startTime": "09:00",
                        "endTime": "05:00",
                        "breakStart": "01:00",
                        "breakEnd": "02:00",
                        "breakDuration": 1,
                        "apiMappedDayName": "thursday",
                        }, {
                        "day": "COMMON.DAYS.FRIDAY_SHORT_LABEL",
                        "startTime": "07:00",
                        "endTime": "07:00",
                        "breakStart": "11:00",
                        "breakEnd": "01:00",
                        "breakDuration": 2,
                        "apiMappedDayName": "friday",
                        }, {
                        "day": "COMMON.DAYS.SATURDAY_SHORT_LABEL",
                        "startTime": "07:30",
                        "endTime": "07:00",
                        "breakStart": "01:00",
                        "breakEnd": "03:00",
                        "breakDuration": 2,
                        "apiMappedDayName": "saturday",
                        }, {
                        "day": "COMMON.DAYS.SUNDAY_SHORT_LABEL",
                        "startTime": "07:00",
                        "endTime": "07:00",
                        "breakStart": "01:00",
                        "breakEnd": "02:00",
                        "breakDuration": 1,
                        "apiMappedDayName": "sunday",
                        }],
                    "notes": [
                        {
                            "id": 7,
                            "message": "EHT not working hour"
                        }
                    ]
                };

                var _$stateParams_ = {
                    dataId: 3,
                };
                sessionSvc = $injector.get('sessionService');
                evntSvc = $injector.get('eventsService');
                rootSvc = $injector.get('rootService');
                cmnSvc = $injector.get('commonService');
                svc = $injector.get('fieldOperatorService');
                jobSvc = $injector.get('jobsService');
                tagSvc = $injector.get('tagsService');
                $q = $injector.get('$q');
                $rootScope = $injector.get('$rootScope');
                $controller = $injector.get('$controller');
                $scope = $rootScope.$new();

                vm = $controller('fieldOperatorDetailController', {
                    $scope: $scope,
                    $stateParams: _$stateParams_
                });

                svc.fieldOperator[_$stateParams_.dataId] = formDirectiveObj;
                $scope.$digest();

                done();
            });

            it('expect to call getFieldOperatorByIdSvc', function (done) {
                var _$stateParams_ = { dataId: 5 }; // Use an ID that doesn't exist in svc.fieldOperator

                vm = $controller('fieldOperatorDetailController', {
                    $scope: $scope,
                    $stateParams: _$stateParams_
                });

                $scope.$digest(); // Flush $q promises

                expect(svc.getFieldOperatorByIdSvc).toHaveBeenCalledWith(5);
                done();
            });


            it('expect to populate vm.fieldOperatorDetail with field operator details', function (done) {
                expect(vm.fieldOperatorDetail.name).toEqual(formDirectiveObj.name);
                expect(vm.fieldOperatorDetail.licenseNumber).toEqual(formDirectiveObj.licenseNumber);
                expect(vm.fieldOperatorDetail.role).toEqual(formDirectiveObj.role);
                expect(vm.fieldOperatorDetail.contractor).toEqual(formDirectiveObj.contractor);
                expect(vm.fieldOperatorDetail.contractorNumber).toEqual(formDirectiveObj.contractorNumber);
                expect(vm.fieldOperatorDetail.contractStartDate).toEqual(formDirectiveObj.contractStartDate);
                expect(vm.fieldOperatorDetail.contractEndDate).toEqual(formDirectiveObj.contractEndDate);
                expect(vm.fieldOperatorDetail.contractSupervisor).toEqual(formDirectiveObj.contractSupervisor);
                expect(vm.fieldOperatorDetail.contractSupervisorPhoneNumber).toEqual(formDirectiveObj.contractSupervisorPhoneNumber);
                expect(vm.fieldOperatorDetail.loginStatus).toEqual(formDirectiveObj.loginStatus);
                expect(vm.fieldOperatorDetail.notes[0].id).toEqual(formDirectiveObj.notes[0].id);
                expect(vm.fieldOperatorDetail.notes[0].name).toEqual(formDirectiveObj.notes[0].name);
                done();
            });

            it('expect to call event state modified', function () {
                expect(evntSvc.event_stateModified).toHaveBeenCalledWith(5, jasmine.any(Object));
            });

            describe('editFieldOperator', function () {
                it('expect to be defined', function () {
                    expect(vm.editFieldOperator).toBeDefined();
                });

                it('expect to go to edit Field Operator page', function () {
                    vm.editFieldOperator();
                    expect(rootSvc.goToPage).toHaveBeenCalledWith('root.edit_fieldOperator', undefined, 3, 3, true);
                });
            });

            // describe('FO tags', function () {
            //     //               TBD :: Please remove this  segment if we dont need tags in FO 
            // });
        });

        describe('when field operator details are already loaded in fieldOperatorService', function () {

            beforeEach(function (done) {
                formDirectiveObj = {
                    "name": "FO0 110001100",
                    "licenseNumber": "SG02 A1452",
                    "role": "driver",
                    "loginStatus": 1,
                    "contractor": "Mohit",
                    "contractorNumber": "65-94561230",
                    "contractStartDate": 1488344665,
                    "contractEndDate": 1488344665,
                    "contractSupervisor": "Arun",
                    "contractSupervisorPhoneNumber": "65-94661320",
                    "workingHours": [{
                        "day": "COMMON.DAYS.MONDAY_SHORT_LABEL",
                        "startTime": "10:00",
                        "endTime": "05:00",
                        "breakStart": "01:00",
                        "breakEnd": "02:00",
                        "breakDuration": 1,
                        "apiMappedDayName": "monday",
                        }, {
                        "day": "COMMON.DAYS.TUESDAY_SHORT_LABEL",
                        "startTime": "09:00",
                        "endTime": "06:00",
                        "breakStart": "01:00",
                        "breakEnd": "02:00",
                        "breakDuration": 1,
                        "apiMappedDayName": "tuesday",
                        }, {
                        "day": "COMMON.DAYS.WEDNESDAY_SHORT_LABEL",
                        "startTime": "10:00",
                        "endTime": "06:00",
                        "breakStart": "02:00",
                        "breakEnd": "04:00",
                        "breakDuration": 2,
                        "apiMappedDayName": "wednesday",
                        }, {
                        "day": "COMMON.DAYS.THURSDAY_SHORT_LABEL",
                        "startTime": "09:00",
                        "endTime": "05:00",
                        "breakStart": "01:00",
                        "breakEnd": "02:00",
                        "breakDuration": 1,
                        "apiMappedDayName": "thursday",
                        }, {
                        "day": "COMMON.DAYS.FRIDAY_SHORT_LABEL",
                        "startTime": "07:00",
                        "endTime": "07:00",
                        "breakStart": "11:00",
                        "breakEnd": "01:00",
                        "breakDuration": 2,
                        "apiMappedDayName": "friday",
                        }, {
                        "day": "COMMON.DAYS.SATURDAY_SHORT_LABEL",
                        "startTime": "07:30",
                        "endTime": "07:00",
                        "breakStart": "01:00",
                        "breakEnd": "03:00",
                        "breakDuration": 2,
                        "apiMappedDayName": "saturday",
                        }, {
                        "day": "COMMON.DAYS.SUNDAY_SHORT_LABEL",
                        "startTime": "07:00",
                        "endTime": "07:00",
                        "breakStart": "01:00",
                        "breakEnd": "02:00",
                        "breakDuration": 1,
                        "apiMappedDayName": "sunday",
                        }],
                    "notes": [
                        {
                            "id": 7,
                            "message": "EHT not working hour"
                        }
                    ]
                };

                var _$stateParams_ = {
                    dataId: 3,
                };
                evntSvc = $injector.get('eventsService');
                rootSvc = $injector.get('rootService');
                cmnSvc = $injector.get('commonService');
                jobSvc = $injector.get('jobsService');
                tagSvc = $injector.get('tagsService');
                svc = $injector.get('fieldOperatorService');
                $q = $injector.get('$q');
                $rootScope = $injector.get('$rootScope');
                $controller = $injector.get('$controller');
                $scope = $rootScope.$new();

                svc.fieldOperator[_$stateParams_.dataId] = formDirectiveObj;

                vm = $controller('fieldOperatorDetailController', {
                    $scope: $scope,
                    $stateParams: _$stateParams_
                });

                $scope.$digest();

                done();
            });

            it('expect not to call getFieldOperatorByIdSvc', function (done) {
                expect(svc.getFieldOperatorByIdSvc).not.toHaveBeenCalled();
                done();
            });

            it('expect to populate vm.fieldOperatorDetail with field operator details', function (done) {
                expect(vm.fieldOperatorDetail.name).toEqual(formDirectiveObj.name);
                expect(vm.fieldOperatorDetail.licenseNumber).toEqual(formDirectiveObj.licenseNumber);
                expect(vm.fieldOperatorDetail.role).toEqual(formDirectiveObj.role);
                expect(vm.fieldOperatorDetail.contractor).toEqual(formDirectiveObj.contractor);
                expect(vm.fieldOperatorDetail.contractorNumber).toEqual(formDirectiveObj.contractorNumber);
                expect(vm.fieldOperatorDetail.contractStartDate).toEqual(formDirectiveObj.contractStartDate);
                expect(vm.fieldOperatorDetail.contractEndDate).toEqual(formDirectiveObj.contractEndDate);
                expect(vm.fieldOperatorDetail.contractSupervisor).toEqual(formDirectiveObj.contractSupervisor);
                expect(vm.fieldOperatorDetail.contractSupervisorPhoneNumber).toEqual(formDirectiveObj.contractSupervisorPhoneNumber);
                expect(vm.fieldOperatorDetail.loginStatus).toEqual(formDirectiveObj.loginStatus);
                expect(vm.fieldOperatorDetail.notes[0].id).toEqual(formDirectiveObj.notes[0].id);
                expect(vm.fieldOperatorDetail.notes[0].name).toEqual(formDirectiveObj.notes[0].name);
                done();
            });

            it('expect to call event state modified', function () {
                expect(evntSvc.event_stateModified).toHaveBeenCalledWith(5, jasmine.any(Object));
            });
        });
    });
})();
