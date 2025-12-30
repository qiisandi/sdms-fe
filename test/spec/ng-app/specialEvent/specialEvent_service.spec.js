'use strict';

describe('specialEventService', function() {

    /* ======================================== App module definition  ==================================================== */
    beforeEach(module('app'));

    /* ======================================== Injection var definition  ==================================================== */
    var service, sessionSvc, cmnSvc, httpSvc, $q, $rootScope;
    
    /* ======================================== Global var definition  ==================================================== */
    var responseObj, errorResponseObj, getSpecialEventsSvcResp, getSpecialEventByIdSvcResp, createSpecialEventSvcResp, updateSpecialEventSvcResp, deleteSpecialEventSvcResp, isApiFailure;

    /* ======================================== Service & other modules definitions  ==================================================== */
    beforeEach(function() {
        
        module(function($provide) {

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
            
            $provide.service('commonService', function($q) {
                
                var q = {
                    defer: jasmine.createSpy('defer').and.callFake(function() {
                        return $q.defer();
                    })
                };

                var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function(obj) {
                    if(obj === null || obj === undefined)
                        return false;
                    else
                        return true;
                });

                return {
                    $q: q,
                    isObjPresent: isObjPresent
                };
            });
            
            $provide.service('httpRequestService', function($q) {
                
                var http = jasmine.createSpy('http').and.callFake(function(apiObjKey, headerObj, dataObj, authToken) {
                    responseObj = {
                        status: "OK",
                        message: null,
                        data: {}
                    };
                    
                    if(!isApiFailure) {
                        if(apiObjKey == 'get_special_events') {
                            responseObj.data = getSpecialEventsSvcResp;
                            return $q.when(responseObj);
                        }
                        else if(apiObjKey == 'get_this_special_event') {
                            responseObj.data = getSpecialEventByIdSvcResp;
                            return $q.when(responseObj);
                        }
                        else if(apiObjKey == 'create_special_event') {
                            responseObj.data = createSpecialEventSvcResp;
                            return $q.when(responseObj);
                        }
                        else if(apiObjKey == 'update_special_event') {
                            responseObj.data = updateSpecialEventSvcResp;
                            return $q.when(responseObj);
                        }
                        else if(apiObjKey == 'delete_special_event') {
                            responseObj.data = deleteSpecialEventSvcResp;
                            return $q.when(responseObj);
                        }
                        else {
                            return $q.reject(errorResponseObj);
                        }
                    }
                    else {
                        return $q.reject(errorResponseObj);
                    }
                });

                return {
                    http: http
                };
            })
        });
        
        module('specialEvent');
    });

    /* ======================================== Dependency injections & spies setup  ==================================================== */
    beforeEach(inject(function(_specialEventService_, _sessionService_, _commonService_, _httpRequestService_, _$q_, _$rootScope_) {
        service = _specialEventService_;
        sessionSvc = _sessionService_;
        cmnSvc = _commonService_;
        httpSvc = _httpRequestService_;
        $q = _$q_;
        $rootScope = _$rootScope_;
    }));

    /* ======================================== Specs  ==================================================== */
    beforeEach(function() {
        isApiFailure = false;
    });

    describe('getSpecialEventsSvc', function() {

        it('expect to be defined', function() {
            expect(service.getSpecialEventsSvc).toBeDefined();
        });

        it('expect to call http with get_special_events', function() {
            var actualResponse;
            service.getSpecialEventsSvc().then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(httpSvc.http).toHaveBeenCalledWith('get_special_events', undefined, undefined, true);
        });

        it('expect to return list of special events', function() {
            getSpecialEventsSvcResp = [
                {
                    id: 10000,
                    name: "YOG2017",
                    event_type: "Sports",
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    active_date_start: "2017-04-01",
                    active_date_end: "2018-04-01",
                    active_time_start: "10:00",
                    active_time_end: "15:00"
                },
                {
                    id: 10001,
                    name: "Friday Prayer",
                    event_type: "Religion",
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    active_date_start: null,
                    active_date_end: null,
                    active_time_start: "16:30",
                    active_time_end: "17:30",
                }
            ];
            var actualResponse;
            var expectedResponse = [
                {
                    id: 10000,
                    name: "YOG2017",
                    eventType: "Sports",
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    startDate: "2017-04-01",
                    endDate: "2018-04-01",
                    startTime: "10:00",
                    endTime: "15:00"
                },
                {
                    id: 10001,
                    name: "Friday Prayer",
                    eventType: "Religion",
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    startDate: null,
                    endDate: null,
                    startTime: "16:30",
                    endTime: "17:30"
                }
            ];
            
            service.getSpecialEventsSvc().then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(actualResponse).toEqual(expectedResponse);
        });
    });

    describe('getSpecialEventByIdSvc', function() {

        it('expect to be defined', function() {
            expect(service.getSpecialEventByIdSvc).toBeDefined();
        });

        it('expect to call http with get_this_special_event', function() {
            var actualResponse, specialEventId = 10000;
            service.getSpecialEventByIdSvc(specialEventId).then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(httpSvc.http).toHaveBeenCalledWith('get_this_special_event', undefined, undefined, true, specialEventId);
        });

        describe('when special event ID is valid', function() {

            it('expect to store special event details in service object ', function() {
                var specialEventId = 10000;
                getSpecialEventByIdSvcResp = {
                    id: specialEventId,
                    name: "YOG2017",
                    event_type: "Sports",
                    address: "25 Kallang Avenue",
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    active_date_start: "2017-04-01",
                    active_date_end: "2018-04-01",
                    active_time_start: "10:00",
                    active_time_end: "15:00",
                    active_days: "1010101" ,
                    remark: "Heavy traffic expected"
                };
                var actualResponse;
                var expectedResponse = {
                    10000: {
                        id: specialEventId,
                        name: "YOG2017",
                        eventType: "Sports",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: "2017-04-01",
                        endDate: "2018-04-01",
                        startTime: "10:00",
                        startTimeHour: '10', 
                        startTimeMins: '00',
                        endTime: "15:00",
                        endTimeHour: '15', 
                        endTimeMins: '00',
                        activeDays: "1010101",
                        remarks: "Heavy traffic expected"
                    }
                };
                
                service.getSpecialEventByIdSvc(specialEventId).then(function(data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(service.specialEvents).toEqual(jasmine.objectContaining(expectedResponse));
            });

            it('expect to store special event details in service object when optional attributes are null-valued', function() {
                var specialEventId = 10000;
                getSpecialEventByIdSvcResp = {
                    id: specialEventId,
                    name: "YOG2017",
                    event_type: "Sports",
                    address: null,
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    active_date_start: null,
                    active_date_end: null,
                    active_time_start: null,
                    active_time_end: null,
                    active_days: null,
                    remark: null,
                };
                var actualResponse;
                var expectedResponse = {
                    10000: {
                        id: specialEventId,
                        name: "YOG2017",
                        eventType: "Sports",
                        address: null,
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: null,
                        endDate: null,
                        startTime: null,
                        startTimeHour: '',
                        startTimeMins: '',
                        endTime: null,
                        endTimeHour: '', 
                        endTimeMins: '',
                        activeDays: null,
                        remarks: null
                    }
                };
                
                service.getSpecialEventByIdSvc(specialEventId).then(function(data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(service.specialEvents).toEqual(jasmine.objectContaining(expectedResponse));
            });

        });

        describe('when special event ID is invalid', function() {

            it('expect to handle error response from special event details API', function() {
                var specialEventId = 10000;
                
                var actualResponse;
                isApiFailure = true;
                var expectedResponse = {
                    "status": "UNKNOWN_ERROR",
                    "message": "Special Event ID " + specialEventId.toString() + " not found.",
                    "data": null
                };
                errorResponseObj = expectedResponse;
                
                service.getSpecialEventByIdSvc(specialEventId).then(function(data) {
                    actualResponse = data;
                }, function(err) {
                    actualResponse = err;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

        });

    });

    describe('createSpecialEventSvc', function() {

        it('expect to be defined', function() {
            expect(service.createSpecialEventSvc).toBeDefined();
        });

        it('expect to call http with create_special_event', function() {
            var actualResponse;
            var createSpecialEventSvcDataObj = {
                name: "YOG2017",
                event_type: "Sports",
                address: "25 Kallang Avenue",
                geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                active_date_start: "2017-04-01",
                active_date_end: "2018-04-01",
                active_time_start: "10:00",
                active_time_end: "15:00",
                active_days: "1010101",
                remark:  "Heavy traffic expected"
            };
            
            service.createSpecialEventSvc(createSpecialEventSvcDataObj).then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(httpSvc.http).toHaveBeenCalledWith('create_special_event', undefined, createSpecialEventSvcDataObj, true);
        });

        it('expect to create special event', function() {
            var createSpecialEventSvcDataObj = {
                name: "YOG2017",
                event_type: "Sports",
                address: "25 Kallang Avenue",
                geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                active_date_start: "2017-04-01",
                active_date_end: "2018-04-01",
                active_time_start: "10:00",
                active_time_end: "15:00",
                active_days: "1010101",
                remark: "Heavy traffic expected"
            };
            createSpecialEventSvcResp = {
                id: 10000
            };
            var actualResponse;
            var expectedResponse = {
                id: 10000
            };
            
            service.createSpecialEventSvc(createSpecialEventSvcDataObj).then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(actualResponse).toEqual(expectedResponse);
        });

        describe('when required attributes are null', function() {

            it('expect to handle error response from special event creation API', function() {
                var createSpecialEventSvcDataObj = {
                    name: null,
                    event_type: null,
                    address: "25 Kallang Avenue",
                    geometry: null,
                    active_date_start: "2017-04-01",
                    active_date_end: "2018-04-01",
                    active_time_start: "10:00",
                    active_time_end: "15:00",
                    active_days: "1010101",
                    remark: "Heavy traffic expected"
                };
                
                var actualResponse;
                isApiFailure = true;
                var errorMissingArguments = [
                    "Name can't be blank", 
                    "Event type can't be blank", 
                    "Geometry can't be blank"
                ];
                var expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };
                errorResponseObj = expectedResponse;
                
                service.createSpecialEventSvc(createSpecialEventSvcDataObj).then(function(data) {
                    actualResponse = data;
                }, function(err) {
                    actualResponse = err;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

        });

        describe('when date fields have incorrect format', function() {

            it('expect to handle error response from special event creation API', function() {
                var createSpecialEventSvcDataObj = {
                    name: "YOG2017",
                    event_type: "Sports",
                    address: "25 Kallang Avenue",
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    active_date_start: "1495688211",
                    active_date_end: "01-04-2017",
                    active_time_start: "10:00",
                    active_time_end: "15:00",
                    active_days: "1010101",
                    remark: "Heavy traffic expected"
                };
                
                var actualResponse;
                isApiFailure = true;
                var errorMissingArguments = [
                    "Active date start has invalid format",
                    "Active date end has invalid format"
                ];
                var expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };
                errorResponseObj = expectedResponse;
                
                service.createSpecialEventSvc(createSpecialEventSvcDataObj).then(function(data) {
                    actualResponse = data;
                }, function(err) {
                    actualResponse = err;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

        });

        describe('when time fields have incorrect format', function() {

            it('expect to handle error response from special event creation API', function() {
                var createSpecialEventSvcDataObj = {
                    name: "YOG2017",
                    event_type: "Sports",
                    address: "25 Kallang Avenue",
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    active_date_start: "2017-04-01",
                    active_date_end: "2018-04-01",
                    active_time_start: "10",
                    active_time_end: "15:00 pm",
                    active_days: "1010101",
                    remark: "Heavy traffic expected"
                };
                
                var actualResponse;
                isApiFailure = true;
                var errorMissingArguments = [
                    "Active time start has invalid format",
                    "Active time end has invalid format"
                ];
                var expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };
                errorResponseObj = expectedResponse;
                
                service.createSpecialEventSvc(createSpecialEventSvcDataObj).then(function(data) {
                    actualResponse = data;
                }, function(err) {
                    actualResponse = err;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

        })

    });

    describe('updateSpecialEventSvc', function() {

        it('expect to be defined', function() {
            expect(service.updateSpecialEventSvc).toBeDefined();
        });

        it('expect to call http with update_special_event', function() {
            var actualResponse;
            var specialEventId = 10000;
            var updateSpecialEventSvcDataObj = {
                name: "YOG2017",
                event_type: "Sports",
                address: "25 Kallang Avenue",
                geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                active_date_start: "2017-04-01",
                active_date_end: "2018-04-01",
                active_time_start: "10:00",
                active_time_end: "15:00",
                active_days: "1010101",
                remark:  "Heavy traffic expected"
            };
            
            service.updateSpecialEventSvc(updateSpecialEventSvcDataObj, specialEventId).then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(httpSvc.http).toHaveBeenCalledWith('update_special_event', undefined, updateSpecialEventSvcDataObj, true, specialEventId);
        });

        it('expect to update special event', function() {
            var specialEventId = 10000;
            var updateSpecialEventSvcDataObj = {
                name: "YOG2017",
                event_type: "Sports",
                address: "25 Kallang Avenue",
                geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                active_date_start: "2017-04-01",
                active_date_end: "2018-04-01",
                active_time_start: "10:00",
                active_time_end: "15:00",
                active_days: "1010101",
                remark: "Heavy traffic expected"
            };
            updateSpecialEventSvcResp = {
                id: specialEventId
            };
            var actualResponse;
            var expectedResponse = {
                id: specialEventId
            };
            
            service.updateSpecialEventSvc(updateSpecialEventSvcDataObj, specialEventId).then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(actualResponse).toEqual(expectedResponse);
        });

        describe('when required attributes are null', function() {

            it('expect to handle error response from special event creation API', function() {
                var specialEventId = 10000;
                var updateSpecialEventSvcDataObj = {
                    name: null,
                    event_type: null,
                    address: "25 Kallang Avenue",
                    geometry: null,
                    active_date_start: "2017-04-01",
                    active_date_end: "2018-04-01",
                    active_time_start: "10:00",
                    active_time_end: "15:00",
                    active_days: "1010101",
                    remark: "Heavy traffic expected"
                };
                
                var actualResponse;
                isApiFailure = true;
                var errorMissingArguments = [
                    "Name can't be blank", 
                    "Event type can't be blank", 
                    "Geometry can't be blank"
                ];
                var expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };
                errorResponseObj = expectedResponse;
                
                service.updateSpecialEventSvc(updateSpecialEventSvcDataObj, specialEventId).then(function(data) {
                    actualResponse = data;
                }, function(err) {
                    actualResponse = err;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

        });

        describe('when date fields have incorrect format', function() {

            it('expect to handle error response from special event creation API', function() {
                var specialEventId = 10000;
                var updateSpecialEventSvcDataObj = {
                    name: "YOG2017",
                    event_type: "Sports",
                    address: "25 Kallang Avenue",
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    active_date_start: "1495688211",
                    active_date_end: "01-04-2017",
                    active_time_start: "10:00",
                    active_time_end: "15:00",
                    active_days: "1010101",
                    remark: "Heavy traffic expected"
                };
                
                var actualResponse;
                isApiFailure = true;
                var errorMissingArguments = [
                    "Active date start has invalid format",
                    "Active date end has invalid format"
                ];
                var expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };
                errorResponseObj = expectedResponse;
                
                service.updateSpecialEventSvc(updateSpecialEventSvcDataObj, specialEventId).then(function(data) {
                    actualResponse = data;
                }, function(err) {
                    actualResponse = err;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

        });

        describe('when time fields have incorrect format', function() {

            it('expect to handle error response from special event creation API', function() {
                var specialEventId = 10000;
                var updateSpecialEventSvcDataObj = {
                    name: "YOG2017",
                    event_type: "Sports",
                    address: "25 Kallang Avenue",
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    active_date_start: "2017-04-01",
                    active_date_end: "2018-04-01",
                    active_time_start: "10",
                    active_time_end: "15:00 pm",
                    active_days: "1010101",
                    remark: "Heavy traffic expected"
                };
                
                var actualResponse;
                isApiFailure = true;
                var errorMissingArguments = [
                    "Active time start has invalid format",
                    "Active time end has invalid format"
                ];
                var expectedResponse = {
                    "status": "INVALID_REQUEST",
                    "message": "Validation error occurred",
                    "data": errorMissingArguments
                };
                errorResponseObj = expectedResponse;
                
                service.updateSpecialEventSvc(updateSpecialEventSvcDataObj, specialEventId).then(function(data) {
                    actualResponse = data;
                }, function(err) {
                    actualResponse = err;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

        })

    });

    describe('deleteSpecialEventSvc', function() {

        it('expect to be defined', function() {
            expect(service.deleteSpecialEventSvc).toBeDefined();
        });

        it('expect to call http with delete_special_event', function() {
            var actualResponse, specialEventId = 10000;
            service.deleteSpecialEventSvc(specialEventId).then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(httpSvc.http).toHaveBeenCalledWith('delete_special_event', undefined, undefined, true, specialEventId);
        });

        describe('when special event ID is valid', function() {

            it('expect to delete the special event', function() {
                var specialEventId = 10000;
                deleteSpecialEventSvcResp = {
                    id: specialEventId
                };
                var actualResponse;
                var expectedResponse = {
                    id: specialEventId
                };
                
                service.deleteSpecialEventSvc(specialEventId).then(function(data) {
                    actualResponse = data;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

        });

        describe('when special event ID is invalid', function() {

            it('expect to handle error response from special event deletion API', function() {
                var specialEventId = 10000;
                
                var actualResponse;
                isApiFailure = true;
                var expectedResponse = {
                    "status": "UNKNOWN_ERROR",
                    "message": "Special Event ID " + specialEventId.toString() + " not found.",
                    "data": null
                };
                errorResponseObj = expectedResponse;
                
                service.deleteSpecialEventSvc(specialEventId).then(function(data) {
                    actualResponse = data;
                }, function(err) {
                    actualResponse = err;
                });
                $rootScope.$digest();
                expect(actualResponse).toEqual(expectedResponse);
            });

        });

    });

})