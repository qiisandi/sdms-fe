'use strict';
(function () {
    describe('fieldOperatorCreateController', function () {
        
        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var vm, sessionSvc, cmnSvc, $q, $rootScope, eventsService, rootService, translationHelper, fieldOperatorService, scope, $translate, $stateParams, _$stateParams_, $controller, httpSvc, $injector;

        /* ======================================== Global var definition  ==================================================== */
        var foObj , responseObj, foUpdatedSuccessResp, fieldOperator = {}, hasErrors = false, fieldOperatorResp, formDirectiveObj;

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
                        event_stateModified : event_stateModified
                    }
                });

                $provide.service('rootService', function () {
                    var goToPage = jasmine.createSpy('goToPage').and.callFake(function (stateName){
                        return stateName;
                    });
                    
                    return {
                        goToPage : goToPage
                    }
                });

                $provide.service('fieldOperatorService', function ($q) {
                    fieldOperatorResp = {
                        "pic": "",
                        "name": "FO0 110001100",
                        "licenseNumber": "SG02 A1452",
                        "role": "driver",
                        "status": 0,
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
                    
                    foUpdatedSuccessResp = {
                        "status": "OK",
                        "message": "Field Operator was successfully Updated.",
                        "data": null
                    };
                    
                    var getFieldOperatorByIdSvc = jasmine.createSpy('getFieldOperatorByIdSvc').and.callFake(function () {
                        fieldOperatorService.fieldOperator[_$stateParams_.dataId] = fieldOperatorResp;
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
                        fieldOperator : fieldOperator,
                        getFieldOperatorByIdSvc : getFieldOperatorByIdSvc,
                        updateFieldOperatorSvc : updateFieldOperatorSvc
                    };
                });

                $provide.provider('translationHelper', function () {
                    var get = function () {return this};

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
                    
                    var openModal = jasmine.createSpy('openModal').and.callFake(function(modalName, modalObj, dataObj) {
                        return;
                    });
                    
                    var processErrorAndShowModal = jasmine.createSpy('processErrorAndShowModal').and.callFake(function (err) {
                        openModal();
                    });

                    return {
                        isObjPresent : isObjPresent,
                        loadingMode : loadingMode,
                        openModal : openModal,
                        processErrorAndShowModal : processErrorAndShowModal,
                        parsePhoneNumber: parsePhoneNumber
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
                        http : http
                    };
                });
            });
            module('fieldOperator');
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
            $translate = $injector.get('$translate');
            rootService = $injector.get('rootService');
            cmnSvc = $injector.get('commonService');
            fieldOperatorService = $injector.get('fieldOperatorService');
            $q = $injector.get('$q');
            $rootScope = $injector.get('$rootScope');
            $controller = $injector.get('$controller');
            scope = $rootScope.$new();

            vm = $controller('fieldOperatorCreateController', {
                $scope: scope,
                $stateParams : _$stateParams_
            });
            
            $rootScope.$digest();

            done();
        });
        
        
        /* ======================================== Specs  ==================================================== */
        describe('createNewFieldOperator', function () {

            beforeEach(function () {
                vm.misc.isEdit = true;
                jasmine.clock().install();

                formDirectiveObj = {
                    "pic": "",
                    "name": "FO0 110001100",
                    "licenseNumber": "SG02 A1452",
                    "role": "driver",
                    "status":0,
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
            });
            
            afterEach(function () {
                jasmine.clock().uninstall();
            });
            
            it('expect to be defined', function () {
                expect(vm.createNewFieldOperator).toBeDefined();
            });
            
            it('expect fieldOperatorDetail to be defined', function() {
                expect(vm.misc.fieldOperatorDetail).toBeDefined();
            });
            
            it('expect html form elements not to be empty', function() {
                expect(vm.formObj.formList.length).not.toEqual(0);
            });
               
            it('expect to populate vm.misc.fieldOperatorDetail with passed object details', function (done) {
                expect(vm.formObj.header).toEqual('ASSETS.FIELD_OPERATOR.EDIT_FIELD_OPERATOR');
                expect(vm.formObj.submitFormBtnLbl).toEqual('ASSETS.FIELD_OPERATOR.UPDATE_FIELD_OPERATOR');
                expect(vm.misc.fieldOperatorDetail.name).toEqual(fieldOperatorResp.name);
                expect(vm.misc.fieldOperatorDetail.licenseNumber).toEqual(fieldOperatorResp.licenseNumber);
                expect(vm.misc.fieldOperatorDetail.status).toEqual(fieldOperatorResp.status);
                expect(vm.misc.fieldOperatorDetail.workingHours.length).toEqual(fieldOperatorResp.workingHours.length);
                expect(vm.misc.fieldOperatorDetail.workingHours[0].day).toEqual(fieldOperatorResp.workingHours[0].day);
                expect(vm.misc.fieldOperatorDetail.workingHours[0].startTime).toEqual(fieldOperatorResp.workingHours[0].startTime);
                expect(vm.misc.fieldOperatorDetail.workingHours[0].endTime).toEqual(fieldOperatorResp.workingHours[0].endTime);
                expect(vm.misc.fieldOperatorDetail.workingHours[0].breakStart).toEqual(fieldOperatorResp.workingHours[0].breakStart);
                expect(vm.misc.fieldOperatorDetail.workingHours[0].breakEnd).toEqual(fieldOperatorResp.workingHours[0].breakEnd);
                expect(vm.misc.fieldOperatorDetail.workingHours[0].breakDuration).toEqual(fieldOperatorResp.workingHours[0].breakDuration);
                expect(vm.misc.fieldOperatorDetail.workingHours[0].apiMappedDayName).toEqual(fieldOperatorResp.workingHours[0].apiMappedDayName);
                expect(vm.misc.fieldOperatorDetail.notes.length).toEqual(fieldOperatorResp.notes.length);
                expect(vm.misc.fieldOperatorDetail.notes[0].id).toEqual(fieldOperatorResp.notes[0].id);
                expect(vm.misc.fieldOperatorDetail.notes[0].message).toEqual(fieldOperatorResp.notes[0].message);
                done();
            });
            
            it('expect update FO to be successful and goto detail view', function (done) {
                vm.createNewFieldOperator(formDirectiveObj);
                vm.formObj.dataId = 3;
                jasmine.clock().tick(1001);
                $rootScope.$digest();
                expect(rootService.goToPage).toHaveBeenCalledWith('root.fieldOperator_detail', 1, 3, vm.formObj.dataId, true);
                done();
            });
            
            it('expect update FO to fail due to api error and show error modal', function (done) {
                hasErrors = true;
                vm.createNewFieldOperator(formDirectiveObj);
                vm.formObj.dataId = 3;
                jasmine.clock().tick(1001);
                $rootScope.$digest();
                expect(cmnSvc.processErrorAndShowModal).toHaveBeenCalledWith(jasmine.any(Object));
                done();
            });
        });

    });
})();