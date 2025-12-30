'use strict';
(function () {
    describe('tsJobsUploadDirectiveService', function () {
        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var service, sessionSvc, cmnSvc, httpSvc, $q, $rootScope, $scope;

        /* ======================================== Global var definition  ==================================================== */
        var responseObj, errorResponse, hasErrors = false,
            csvJobSampleResp, xlsxJobSampleResp, jobsValidateResp;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {

            csvJobSampleResp = {
                status: "OK",
                message: null,
                data: "Y29tcGFueV9pZCxuYW1lLGNvZGUsbG9jYXRpb25faWQsam9iX3ByaW9yaXR5\nX2lkLHJlc3RyaWN0aW9uLGVuZm9y"
            };

            xlsxJobSampleResp = {
                status: "OK",
                message: null,
                data: "UEsDBBQACAgIAFErDksAAAAAAAAAAAAAAAALAAAAX3JlbHMvLnJlbHOtks9K\nAzEQh+99ipB7d7YVRGSzvYjQm0h9gJjM/mE3mTAZdX17gwhaqaUHj0"
            };

            jobsValidateResp = {
                "status": "OK",
                "message": "Your multiple job upload request is scheduled for processing. You will receive a notification once it's processed.",
                "data": {
                    "id": 91,
                    "status": "processing",
                    "request_type": "validate",
                    "file_metadata": {
                        "name": "JobListSample (1).xlsx",
                        "type": "xlsx",
                        "size": 10628
                    },
                    "created_at": "2019-01-08T09:37:57.853Z"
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
                
                $provide.service('commonService', function () {
                    var q = {
                        defer: jasmine.createSpy('defer').and.callFake(function () {
                            return $q.defer();
                        })
                    };
                    
                    var formatTimeFieldWithPadding = jasmine.createSpy('formatTimeFieldWithPadding').and.callFake(function (time) {
                        var time = (isNaN(time) || time == '') ? 0 : time;

                        if (time < 10) {
                            return '0' + parseInt(time);
                        } else {
                            return time;
                        }
                    });
                    
                    var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                        if (obj === null || obj === undefined)
                            return false;
                        else
                            return true;
                    });

                    return {
                        $q: q,
                        isObjPresent: isObjPresent,
                        formatTimeFieldWithPadding: formatTimeFieldWithPadding
                    }
                });

                $provide.service('httpRequestService', function ($q) {
                    var http = jasmine.createSpy('http').and.callFake(function (apiObjKey, headerObj, dataObj, authToken, idOnUrl) {
                        responseObj = {
                            status: "OK",
                            message: null,
                        };

                        if (apiObjKey == 'get_csv_jobs_sample') {
                            if (!hasErrors) {
                                responseObj.data = csvJobSampleResp;
                                return $q.when(responseObj);
                            } else {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = {};
                                return $q.reject(responseObj);
                            }
                        } else if (apiObjKey == 'get_xlsx_jobs_sample') {
                            if (!hasErrors) {
                                responseObj.data = xlsxJobSampleResp;
                                return $q.when(responseObj);
                            } else {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = {};
                                return $q.reject(responseObj);
                            }
                        } else if (apiObjKey == 'create_multiple_jobs') {
                            if (!hasErrors) {
                                responseObj.message = "Job was successfully created.";
                                responseObj.data = {
                                    id: 10000
                                };
                                return $q.when(responseObj);
                            } else {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = {};
                                return $q.reject(responseObj);
                            }
                        } else if (apiObjKey == 'jobs_validate') {
                            if (!hasErrors) {
                                return $q.when(jobsValidateResp);
                            } else {
                                hasErrors = false;
                                responseObj.status = "INVALID_REQUEST";
                                responseObj.message = "Validation error occurred";
                                responseObj.data = {};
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
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_tsJobsUploadDirectiveService_, _sessionService_, _commonService_, _httpRequestService_, _$q_, _$rootScope_) {
            service = _tsJobsUploadDirectiveService_;
            sessionSvc = _sessionService_;
            cmnSvc = _commonService_;
            httpSvc = _httpRequestService_;
            $q = _$q_;
            $rootScope = _$rootScope_;
            $scope = $rootScope.$new();
        }));

        /* ======================================== Specs  ==================================================== */
        describe('downloadJobsSampleFileSvc', function () {
            it('expect to be defined', function () {
                expect(service.downloadJobsSampleFileSvc).toBeDefined();
            });

            describe('when file type is csv', function () {
                it('expect to be called with get_csv_jobs_sample', function () {
                    var actualResponse;
                    service.downloadJobsSampleFileSvc('csv').then(function (data) {
                        actualResponse = data;
                    });
                    $scope.$digest();
                    expect(httpSvc.http).toHaveBeenCalledWith('get_csv_jobs_sample', undefined, undefined, true, undefined);
                });

                it('expect downloadJobsSampleFileSvc to successfully download the file', function () {
                    var actualResponse;
                    service.downloadJobsSampleFileSvc('csv').then(function (data) {
                        actualResponse = data;
                    });
                    $scope.$digest();
                    expect(actualResponse.status).toEqual("OK");
                });

                it('expect to return error if any error occurs', function () {
                    var actualResponse, errorResponse;
                    var expectedResponse = {
                        status: "INVALID_REQUEST",
                        message: "Validation error occurred",
                        data: {}
                    };
                    hasErrors = true;

                    service.downloadJobsSampleFileSvc('csv').then(function (data) {
                        actualResponse = data;
                    }, function (err) {
                        errorResponse = err;
                    });

                    $scope.$digest();
                    expect(errorResponse).toEqual(expectedResponse);
                });
            });

            describe('when file type is xlsx', function () {
                it('expect to be called with get_xlsx_jobs_sample', function () {
                    var actualResponse;
                    service.downloadJobsSampleFileSvc('xlsx').then(function (data) {
                        actualResponse = data;
                    });
                    $scope.$digest();
                    expect(httpSvc.http).toHaveBeenCalledWith('get_xlsx_jobs_sample', undefined, undefined, true, undefined);
                });

                it('expect downloadJobsSampleFileSvc to successfully download the file', function () {
                    var actualResponse;
                    service.downloadJobsSampleFileSvc('xlsx').then(function (data) {
                        actualResponse = data;
                    });
                    $scope.$digest();
                    expect(actualResponse.status).toEqual("OK");
                });

                it('expect to return error if any error occurs', function () {
                    var actualResponse, errorResponse;
                    var expectedResponse = {
                        status: "INVALID_REQUEST",
                        message: "Validation error occurred",
                        data: {}
                    };
                    hasErrors = true;

                    service.downloadJobsSampleFileSvc('xlsx').then(function (data) {
                        actualResponse = data;
                    }, function (err) {
                        errorResponse = err;
                    });

                    $scope.$digest();
                    expect(errorResponse).toEqual(expectedResponse);
                });
            });
        });

        describe('validateUploadedJobsFileSvc', function () {
            var jobsFileObj = {};

            it('expect to be defined', function () {
                expect(service.validateUploadedJobsFileSvc).toBeDefined();
            });

            it('expect to be called with jobs_validate', function () {
                var actualResponse;
                service.validateUploadedJobsFileSvc(jobsFileObj).then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('jobs_validate', undefined, jobsFileObj, true, undefined);
            });

            it('expect file to be validated', function () {
                var actualResponse;
                var expectedResponse = [{
                    jobIndex: 0,
                    locationId: undefined,
                    locationName: undefined,
                    enforcementDate: '2017-05-19',
                    duration: '120',
                    priorityId: 10000
                }, {
                    jobIndex: 1,
                    locationId: 10000,
                    locationName: 'Kallang Ave',
                    enforcementDate: '2017-05-19',
                    duration: '120',
                    priorityId: 10000
                }];
                service.validateUploadedJobsFileSvc(jobsFileObj).then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(actualResponse).toEqual(jobsValidateResp);
            });

            it('expect to return error if any error occurs', function () {
                var actualResponse, errorResponse;
                var expectedResponse = {
                    status: "INVALID_REQUEST",
                    message: "Validation error occurred",
                    data: {}
                };
                hasErrors = true;

                service.validateUploadedJobsFileSvc(jasmine.any(Object)).then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                $scope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
        });

        describe('createMultipleJobsSvc', function () {
            var jobsArrayObj;

            beforeEach(function () {
                jobsArrayObj = {
                    data: {
                        job_array: [{
                            "location_id": 10000,
                            "job_priority_id": 10000,
                            "enforcement_date": "2017-05-25",
                            "duration": 20
                        }]
                    }
                };
            });

            it('expect to be defined', function () {
                expect(service.createMultipleJobsSvc).toBeDefined();
            });

            it('expect to be called with create_multiple_jobs', function () {
                var actualResponse;
                service.createMultipleJobsSvc(jobsArrayObj).then(function (data) {
                    actualResponse = data;
                });
                $scope.$digest();
                expect(httpSvc.http).toHaveBeenCalledWith('create_multiple_jobs', undefined, jobsArrayObj, true, undefined);
            });

            it('expect to create multiple job', function () {
                var actualResponse, expectedResponse;

                service.createMultipleJobsSvc(jobsArrayObj).then(function (data) {
                    actualResponse = data;
                });

                expectedResponse = {
                    status: "OK",
                    message: "Total 1 job was successfully created.",
                    data: {
                        id: 10000
                    }
                };

                $scope.$digest();
                expect(actualResponse.status).toEqual(expectedResponse.status);
            });

            it('expect to return error if any error occurs', function () {
                var actualResponse, errorResponse;
                var expectedResponse = {
                    status: "INVALID_REQUEST",
                    message: "Validation error occurred",
                    data: {}
                };
                hasErrors = true;

                service.createMultipleJobsSvc(jasmine.any(Object)).then(function (data) {
                    actualResponse = data;
                }, function (err) {
                    errorResponse = err;
                });

                $scope.$digest();
                expect(errorResponse).toEqual(expectedResponse);
            });
        });
    });
})();
