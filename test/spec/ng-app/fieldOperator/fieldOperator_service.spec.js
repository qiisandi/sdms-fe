'use strict';
(function () {
    describe('fieldOperatorService', function () {
        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var service, sessionSvc, cmnSvc, httpSvc, $q, $rootScope;

        /* ======================================== Global var definition  ==================================================== */
        var responseObj, errorResponse, hasErrors = false, errorMissingArguments = [], fieldOperatorObj = {}, fieldOperatorRespObj;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {

            fieldOperatorRespObj = {
                "id":1,
                "name": "FO 1",
                "phone_number": "98-83072598",
                "login_status": 1,
                "status": 1,
                "license_number": "SG12 A1452",
                "monday_work_start": "10:00",
                "monday_work_end": "17:00",
                "monday_break_start": "13:00",
                "monday_break_end": "14:00",
                "monday_break_duration": 1,
                "tuesday_work_start": "10:00",
                "tuesday_work_end": "17:00",
                "tuesday_break_start": "14:00",
                "tuesday_break_end": "15:00",
                "tuesday_break_duration": 1,
                "wednesday_work_start": "10:00",
                "wednesday_work_end": "17:00",
                "wednesday_break_start": "15:00",
                "wednesday_break_end": "16:00",
                "wednesday_break_duration": 1,
                "thursday_work_start": "10:00",
                "thursday_work_end": "17:00",
                "thursday_break_start": "14:00",
                "thursday_break_end": "15:00",
                "thursday_break_duration": 1,
                "friday_work_start": "10:00",
                "friday_work_end": "17:00",
                "friday_break_start": "13:00",
                "friday_break_end": "14:00",
                "friday_break_duration": 1,
                "saturday_work_start": "10:00",
                "saturday_work_end": "17:00",
                "saturday_break_start": "14:00",
                "saturday_break_end": "15:00",
                "saturday_break_duration": 1,
                "sunday_work_start": "10:00",
                "sunday_work_end": "17:00",
                "sunday_break_start": "14:00",
                "sunday_break_end": "15:00",
                "sunday_break_duration": 1,
                "contractor": "Mohit",
                "contractor_phone_number": "78-94561230",
                "contract_start_date": 1479280938,
                "contract_end_date": 1479280938,
                "contract_supervisor": "Arun",
                "contract_supervisor_phone": "78-94661320",
                "notes": [
                    {
                        "id": 12 ,
                        "message": "Field Operator working hour 1am-2pm",
                        "created_by": "Deepak",
                        "created_at": 1479280938
                    }
                  ],
                "paired_mevs": [
                    {
                        "pair_id": 3,
                        "mev_id": 19,
                        "number_plate": "AA-1234-CCC",
                        "mev_name": "MEV1"
                    }
                ],
                "company": {
                    "id": 1,
                    "name": "QI"
                }
            };

            module(function ($provide) {
                $provide.service('sessionService', function() {

                    var stateObj = {
                        leftMenuItems: [],
                        leftSideMenuStates: {},
                        toOpenTab: {}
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
                        getStateObj: getStateObj,
                        authenticateSession: authenticateSession,
                        isUserLoggedIn: isUserLoggedIn
                    };
                });
                
                $provide.service('commonService', function ($q) {
                    var q = {
                        defer: jasmine.createSpy('defer').and.callFake(function () {
                            return $q.defer();
                        })
                    };

                    var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                        if (obj == null || obj == undefined)
                            return false;
                        else
                            return true;
                    });
                    
                    var getEpochTimeInMs = jasmine.createSpy('getEpochTimeInMs').and.callFake(function (epochDateTime) {
                        var totalNoOfCharForCurrentTimeInSeconds = Number(Math.floor(Date.now() / 1000)).toString().length;
                        var totalNoOfCharForCurrentTimeInMilliseconds = Number(Date.now()).toString().length;
                        if (Number(epochDateTime).toString().length == totalNoOfCharForCurrentTimeInMilliseconds) {
                            return epochDateTime
                        } else if (Number(epochDateTime).toString().length == totalNoOfCharForCurrentTimeInSeconds) {
                            return epochDateTime * 1000
                        } else {
                            throw new TypeError('Parameter passed in is not in seconds or milliseconds: ' + epochDateTime);
                        }
                    });

                    var minuteToHm = jasmine.createSpy('minuteToHm').and.callFake(function (numberOfMinute) {
                        numberOfMinute = Number(numberOfMinute);
                        var h = Math.floor(numberOfMinute / 60);
                        var m = Math.floor(numberOfMinute % 60);
                        return ('0' + h).slice(-2) + ":" + ('0' + m).slice(-2);
                    });
                    
                    return {
                        isObjPresent: isObjPresent,
                        $q: q,
                        minuteToHm: minuteToHm,
                        getEpochTimeInMs: getEpochTimeInMs
                    }
                });
                $provide.service('httpRequestService', function ($q) {
                    var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken, idOnUrl) {
                        responseObj = {
                            status: "OK",
                            message: null,
                            data: {}
                        };

                        if (apiObjKey == 'get_this_field_operator') {
                            responseObj.data = fieldOperatorRespObj;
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
                })
            });
            module('fieldOperator');
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_fieldOperatorService_, _sessionService_, _commonService_, _httpRequestService_, _$q_, _$rootScope_) {
            service = _fieldOperatorService_;
            sessionSvc = _sessionService_;
            cmnSvc = _commonService_;
            httpSvc = _httpRequestService_;
            $q = _$q_;
            $rootScope = _$rootScope_;
        }));

        /* ======================================== Specs  ==================================================== */
        describe('getFieldOperatorByIdSvc', function () {

            it('expect to be defined', function () {
                expect(service.getFieldOperatorByIdSvc).toBeDefined();
            });

            it('expect to call http with get_this_field_operator', function () {
                var actualResponse, fieldOperatorId;
                service.getFieldOperatorByIdSvc(fieldOperatorId).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('get_this_field_operator', undefined, undefined, true, fieldOperatorId);
            });

            it('expect to retrieve field operator details by id', function () {
                var actualResponse, fieldOperatorId = 1;
                var expectedResponse = {
                    status: 'OK',
                    message: null,
                    data: {
                        "id": 1,
                        "name": "FO 1",
                        "phone_number": "98-83072598",
                        "login_status": 1,
                        "status": 1,
                        "license_number": "SG12 A1452",
                        "monday_work_start": "10:00",
                        "monday_work_end": "17:00",
                        "monday_break_start": "13:00",
                        "monday_break_end": "14:00",
                        "monday_break_duration": 1,
                        "tuesday_work_start": "10:00",
                        "tuesday_work_end": "17:00",
                        "tuesday_break_start": "14:00",
                        "tuesday_break_end": "15:00",
                        "tuesday_break_duration": 1,
                        "wednesday_work_start": "10:00",
                        "wednesday_work_end": "17:00",
                        "wednesday_break_start": "15:00",
                        "wednesday_break_end": "16:00",
                        "wednesday_break_duration": 1,
                        "thursday_work_start": "10:00",
                        "thursday_work_end": "17:00",
                        "thursday_break_start": "14:00",
                        "thursday_break_end": "15:00",
                        "thursday_break_duration": 1,
                        "friday_work_start": "10:00",
                        "friday_work_end": "17:00",
                        "friday_break_start": "13:00",
                        "friday_break_end": "14:00",
                        "friday_break_duration": 1,
                        "saturday_work_start": "10:00",
                        "saturday_work_end": "17:00",
                        "saturday_break_start": "14:00",
                        "saturday_break_end": "15:00",
                        "saturday_break_duration": 1,
                        "sunday_work_start": "10:00",
                        "sunday_work_end": "17:00",
                        "sunday_break_start": "14:00",
                        "sunday_break_end": "15:00",
                        "sunday_break_duration": 1,
                        "contractor": "Mohit",
                        "contractor_phone_number": "78-94561230",
                        "contract_start_date": 1479280938,
                        "contract_end_date": 1479280938,
                        "contract_supervisor": "Arun",
                        "contract_supervisor_phone": "78-94661320",
                        "notes": [
                            {
                                "id": 12,
                                "message": "Field Operator working hour 1am-2pm",
                                "created_by": "Deepak",
                                "created_at": 1479280938
                            }
                        ],
                        "paired_mevs": [
                            {
                                "pair_id": 3,
                                "mev_id": 19,
                                "number_plate": "AA-1234-CCC",
                                "mev_name": "MEV1"
                            }
                        ],
                        "company": {
                            "id": 1,
                            "name": "QI"
                        }
                    }
                };
                service.getFieldOperatorByIdSvc(fieldOperatorId).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
                expect(service.fieldOperator[1].name).toEqual(expectedResponse.data.name);
                expect(service.fieldOperator[1].licenseNumber).toEqual(expectedResponse.data.license_number);
                expect(service.fieldOperator[1].status).toEqual(expectedResponse.data.status);
                expect(service.fieldOperator[1].workingHours[1].startTime).toEqual(expectedResponse.data.monday_work_start);
                expect(service.fieldOperator[1].workingHours[1].endTime).toEqual(expectedResponse.data.monday_work_end);
                expect(service.fieldOperator[1].workingHours[1].breakStart).toEqual(expectedResponse.data.monday_break_start);
                expect(service.fieldOperator[1].workingHours[1].breakEnd).toEqual(expectedResponse.data.monday_break_end);
                expect(service.fieldOperator[1].workingHours[1].breakDuration).toEqual(expectedResponse.data.monday_break_duration);
                expect(service.fieldOperator[1].notes.length).toEqual(expectedResponse.data.notes.length);
                expect(service.fieldOperator[1].notes[0].id).toEqual(expectedResponse.data.notes[0].id);
                expect(service.fieldOperator[1].notes[0].message).toEqual(expectedResponse.data.notes[0].message);
                
                fieldOperatorRespObj.login_status = 0;
                var expectedResponse = {
                    status: 'OK',
                    message: null,
                    data: {
                        "id": 1,
                        "name": "FO 1",
                        "phone_number": "98-83072598",
                        "login_status": 0,
                        "status": 1,
                        "license_number": "SG12 A1452",
                        "monday_work_start": "10:00",
                        "monday_work_end": "17:00",
                        "monday_break_start": "13:00",
                        "monday_break_end": "14:00",
                        "monday_break_duration": 1,
                        "tuesday_work_start": "10:00",
                        "tuesday_work_end": "17:00",
                        "tuesday_break_start": "14:00",
                        "tuesday_break_end": "15:00",
                        "tuesday_break_duration": 1,
                        "wednesday_work_start": "10:00",
                        "wednesday_work_end": "17:00",
                        "wednesday_break_start": "15:00",
                        "wednesday_break_end": "16:00",
                        "wednesday_break_duration": 1,
                        "thursday_work_start": "10:00",
                        "thursday_work_end": "17:00",
                        "thursday_break_start": "14:00",
                        "thursday_break_end": "15:00",
                        "thursday_break_duration": 1,
                        "friday_work_start": "10:00",
                        "friday_work_end": "17:00",
                        "friday_break_start": "13:00",
                        "friday_break_end": "14:00",
                        "friday_break_duration": 1,
                        "saturday_work_start": "10:00",
                        "saturday_work_end": "17:00",
                        "saturday_break_start": "14:00",
                        "saturday_break_end": "15:00",
                        "saturday_break_duration": 1,
                        "sunday_work_start": "10:00",
                        "sunday_work_end": "17:00",
                        "sunday_break_start": "14:00",
                        "sunday_break_end": "15:00",
                        "sunday_break_duration": 1,
                        "contractor": "Mohit",
                        "contractor_phone_number": "78-94561230",
                        "contract_start_date": 1479280938,
                        "contract_end_date": 1479280938,
                        "contract_supervisor": "Arun",
                        "contract_supervisor_phone": "78-94661320",
                        "notes": [
                            {
                                "id": 12,
                                "message": "Field Operator working hour 1am-2pm",
                                "created_by": "Deepak",
                                "created_at": 1479280938
                            }
                        ],
                        "paired_mevs": [
                            {
                                "pair_id": 3,
                                "mev_id": 19,
                                "number_plate": "AA-1234-CCC",
                                "mev_name": "MEV1"
                            }
                        ],
                        "company": {
                            "id": 1,
                            "name": "QI"
                        }
                    }
                };
                service.getFieldOperatorByIdSvc(fieldOperatorId).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
                expect(service.fieldOperator[1].loginStatusString).toEqual('ASSETS.MISC.OFFLINE_STATUS');
            });
        });

        describe('updateFieldOperatorSvc', function () {
            
            beforeEach(function () {
                fieldOperatorObj = {
                    "image_url": null,
                    "name": "FO0 110001100",
                    "phone_number": "98-83072598",
                    "company": {
                        "id": 1,
                        "name": "Quantum Inventions Development Center"
                    },
                    "login_status": 0,
                    "status": 0,
                    "license_number": "SG12 A1452",
                    "monday_work_start": "10:00",
                    "monday_work_end": "05:00",
                    "monday_break_start": "01:00",
                    "monday_break_end": "02:00",
                    "monday_break_duration": 1,
                    "tuesday_work_start": "09:00",
                    "tuesday_work_end": "06:00",
                    "tuesday_break_start": "01:00",
                    "tuesday_break_end": "02:00",
                    "tuesday_break_duration": 1,
                    "wednesday_work_start": "10:00",
                    "wednesday_work_end": "06:00",
                    "wednesday_break_start": "02:00",
                    "wednesday_break_end": "04:00",
                    "wednesday_break_duration": 2,
                    "thursday_work_start": "09:00",
                    "thursday_work_end": "05:00",
                    "thursday_break_start": "01:00",
                    "thursday_break_end": "02:00",
                    "thursday_break_duration": 1,
                    "friday_work_start": "07:00",
                    "friday_work_end": "07:00",
                    "friday_break_start": "11:00",
                    "friday_break_end": "01:00",
                    "friday_break_duration": 2,
                    "saturday_work_start": "07:00",
                    "saturday_work_end": "07:00",
                    "saturday_break_start": "01:00",
                    "saturday_break_end": "03:00",
                    "saturday_break_duration": 2,
                    "sunday_work_start": "07:00",
                    "sunday_work_end": "07:00",
                    "sunday_break_start": "01:00",
                    "sunday_break_end": "02:00",
                    "sunday_break_duration": 1,
                    "contractor": "Mohit",
                    "contractor_phone_number": "78-94561230",
                    "contract_start_date": 1479280938,
                    "contract_end_date": 1479280938,
                    "contract_supervisor": "Arun",
                    "contract_supervisor_phone": "78-94661320",
                    "notes": [
                        {
                            "id": 9,
                            "message": "EHT off time on sunday",
                            "created_by": "dispatcher1",
                            "created_at": 1487582982
                        },
                        {
                            "id": 8,
                            "message": "EHT working hour 10am-2pm",
                            "created_by": "dispatcher1",
                            "created_at": 1487582982
                        }
                    ],
                    "paired_mevs": []
                };
            });

            it('expect to be defined', function () {
                expect(service.updateFieldOperatorSvc).toBeDefined();
            });

            it('expect to call http with get_this_field_operator', function () {
                var actualResponse, fieldOperatorId;

                service.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(function (data) {
                    actualResponse = data;
                });

                $rootScope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('update_field_operator', undefined, fieldOperatorObj, true, fieldOperatorId);
            });

            it('expect to update Field Operator', function () {
                var actualResponse, fieldOperatorId = 1, expectedResponse;

                service.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    "status": "OK",
                    "message": "Field Operator was successfully Updated.",
                    "data": null
                };

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

            it('expect to fail Field Operator update when name is not unique', function () {
                var actualResponse, fieldOperatorId = 1, expectedResponse, errorResponse;

                hasErrors = true;

                errorMissingArguments = [];
                errorMissingArguments.push("Name has already been taken");

                service.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(function (data) {
                    actualResponse = data;
                }, function (response) {
                    errorResponse = response;
                });

                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": ["Name has already been taken"]
                };

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
            
            it('expect to fail Field Operator update when name is blank', function () {
                var actualResponse, fieldOperatorId = 1, expectedResponse, errorResponse;
                fieldOperatorObj.name = null;
                
                hasErrors = true;

                errorMissingArguments = [];
                errorMissingArguments.push("Name can't be blank");

                service.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(function (data) {
                    actualResponse = data;
                }, function (response) {
                    errorResponse = response;
                });

                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": ["Name can't be blank"]
                };

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
            
            it('expect to fail Field Operator update when phone number format does not match', function () {
                var actualResponse, fieldOperatorId = 1, expectedResponse, errorResponse;
                fieldOperatorObj.phone_number = 1234567890;
                fieldOperatorObj.name = "Dummy_FO_00";

                hasErrors = true;

                errorMissingArguments = [];
                errorMissingArguments.push("Phone number has invalid format");

                service.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(function (data) {
                    actualResponse = data;
                }, function (response) {
                    errorResponse = response;
                });

                expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": ["Phone number has invalid format"]
                };

                $rootScope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
            
            it('expect to pass Field Operator update when license number is null', function () {
                var actualResponse, fieldOperatorId = 1, expectedResponse, errorResponse;
                fieldOperatorObj.license_number = null;
                fieldOperatorObj.name = "Dummy_FO_00";

                service.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(function (data) {
                    actualResponse = data;
                }, function (response) {
                    errorResponse = response;
                });

                expectedResponse = {
                    "status": "OK",
                    "message": "Field Operator was successfully Updated.",
                    "data": null
                };

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });
            
            it('expect to pass Field Operator update when monday working hour is null', function () {
                var actualResponse, fieldOperatorId = 1, expectedResponse, errorResponse;
                fieldOperatorObj.monday_work_start = null;
                fieldOperatorObj.name = "Dummy_FO_00";

                service.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(function (data) {
                    actualResponse = data;
                }, function (response) {
                    errorResponse = response;
                });

                expectedResponse = {
                    "status": "OK",
                    "message": "Field Operator was successfully Updated.",
                    "data": null
                };

                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });
            
            describe('when contractor attributes are missing', function () {

                it('expect to fail Field Operator update when contractor is null', function () {
                    var actualResponse, fieldOperatorId = 1, expectedResponse, errorResponse;
                    fieldOperatorObj.contractor = null;
                    fieldOperatorObj.name = "Dummy_FO_00";
                    
                    hasErrors = true;

                    errorMissingArguments = [];
                    errorMissingArguments.push("Contractor can't be blank");

                    service.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(function (data) {
                        actualResponse = data;
                    }, function (response) {
                        errorResponse = response;
                    });

                    expectedResponse = {
                        "status": "INVALID_REQUEST",
                        "message": "Validation error occurred",
                        "data": ["Contractor can't be blank"]
                    };

                    $rootScope.$digest();
                    expect(errorResponse).toEqual(expectedResponse);
                });
                
                it('expect to fail Field Operator update when contractor_phone_number is null', function () {
                    var actualResponse, fieldOperatorId = 1, expectedResponse, errorResponse;
                    fieldOperatorObj.contractor_phone_number = null;
                    fieldOperatorObj.name = "Dummy_FO_01";
                    
                    hasErrors = true;

                    errorMissingArguments = [];
                    errorMissingArguments.push("Contractor phone number can't be blank");

                    service.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(function (data) {
                        actualResponse = data;
                    }, function (response) {
                        errorResponse = response;
                    });

                    expectedResponse = {
                        "status": "INVALID_REQUEST",
                        "message": "Validation error occurred",
                        "data": ["Contractor phone number can't be blank"]
                    };

                    $rootScope.$digest();
                    expect(errorResponse).toEqual(expectedResponse);
                });
                
                it('expect to fail Field Operator update when contract start and end date is null', function () {
                    var actualResponse, fieldOperatorId = 1, expectedResponse, errorResponse;
                    fieldOperatorObj.contract_start_date = null;
                    fieldOperatorObj.contract_end_date = null;
                    
                    hasErrors = true;

                    errorMissingArguments = [];
                    errorMissingArguments.push("Contract start date can't be blank");
                    errorMissingArguments.push("Contract end date can't be blank");
                    errorMissingArguments.push("Name has already been taken");

                    service.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(function (data) {
                        actualResponse = data;
                    }, function (response) {
                        errorResponse = response;
                    });

                    expectedResponse = {
                        "status": "INVALID_REQUEST",
                        "message": "Validation error occurred",
                        "data": ["Contract start date can't be blank","Contract end date can't be blank","Name has already been taken"]
                    };

                    $rootScope.$digest();
                    expect(errorResponse).toEqual(expectedResponse);
                });
            });
        });
    });
})();
