'use strict';
(function () {
    describe('jobCreateController', function () {

        /* ======================================== App module definition  ==================================================== */
        beforeEach(module('app'));

        /* ======================================== Injection var definition  ==================================================== */
        var vm, sessionSvc, cmnSvc, svc, rootService, mevSvc, $q, $rootScope, scope, $translate, $stateParams, $controller, $injector;

        /* ======================================== Global var definition  ==================================================== */
        var eht = {}, responseObj, hasErrors = false, formDirectiveObj, jobRespObj, _$stateParams_, priorities;

        /* ======================================== Service & other modules definitions =========================================== */
        beforeEach(function () {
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
                    });
                    
                    var permissionObj = {
                        permissions: {
                            manual_job_creation: true
                        }
                    };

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

                $provide.service('commonService', function () {
                    var loadingMode = jasmine.createSpy('loadingMode').and.callThrough();

                    var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                        if (obj === null || obj === undefined)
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

                    return {
                        isObjPresent: isObjPresent,
                        loadingMode: loadingMode,
                        openModal: openModal,
                        processErrorAndShowModal: processErrorAndShowModal
                    };
                });

                $provide.service('jobsService', function ($q) {
                    
                    var disableUpdateJobStatusIdList = [10002, 10004, 10005, 10006, 10007, 10008, 10009];

                    var jobType = [{
                        id: 10000,
                        name: "Regular"
                        }, {
                        id: 10001,
                        name: "Planned"
                        }, {
                        id: 10002,
                        name: "Ad Hoc"
                        }, {
                        id: 10003,
                        name: "Urgent"
                    }];

                    priorities = [{
                        id: 10000,
                        name: "High"
                        }, {
                        id: 10001,
                        name: "Medium"
                        }, {
                        id: 10002,
                        name: "Low"
                    }];

                    jobRespObj = {
                        jobId: 10000,
                        jobSequenceNumber: undefined,
                        zones: [{
                            id: 1,
                            name: "Zone A",
                            description: "Zone A description",
                            geometry: "POLYGON((100.78948977403343 19.699485994162497,100.87738039903343 19.663280219987662,100.77301028184593 19.64776095569737,100.78948977403343 19.699485994162497))"
                        }],
                        name: "test job 1",
                        code: "JOB-001",
                        location: {
                            id: 10026,
                            name: "Hydrabad 1"
                        },
                        jobType: {
                            id: 1,
                            name: "Regular"
                        },
                        priority: {
                            id: 1,
                            name: "High"
                        },
                        jobStatus: {
                            id: 10000,
                            name: "Unassigned"
                        },
                        enforcementDate: "2017-02-06",
                        enforcementStartTime: "14:00",
                        enforcementEndTime: "20:00",
                        enforcementStartTime1: "14:00",
                        enforcementEndTime1: "22:00",
                        enforcementStartTime2: "13:00",
                        enforcementEndTime2: "20:00",
                        duration: 300,
                        remark: null,
                        fieldOperatorMevPair: {
                            pairId: undefined
                        },
                        comments: []
                    };

                    var createJobSvcResp = {
                        status: "OK",
                        message: "Job was successfully created.",
                        data: {
                            id: 10000
                        }
                    };
                    
                    var getJobPrioritiesSvc = jasmine.createSpy('getJobPrioritiesSvc').and.callFake(function(){
                        this.priorities = priorities;
                        return $q.when(priorities);
                    });
                    
                    var createNewJobSvc = jasmine.createSpy('createNewJobSvc').and.callFake(function () {
                        responseObj = {};
                        if (!hasErrors) {
                            return $q.when(createJobSvcResp);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Validation error occurred";
                            return $q.reject(responseObj);
                        }
                    });

                    var getJobByIdSvc = jasmine.createSpy('getJobByIdSvc').and.callFake(function () {
                        responseObj = {};
                        svc.jobs[_$stateParams_.dataId] = jobRespObj;
                        if (!hasErrors) {
                            return $q.when(jobRespObj);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Validation error occurred";
                            return $q.reject(responseObj);
                        }
                    });
                    
                    var updateJobSvc = jasmine.createSpy('updateJobSvc').and.callFake(function () {
                        responseObj = {};
                        if (!hasErrors) {
                            var jobUpdatedSuccessResp = {
                                "status": "OK",
                                "message": "Job was successfully Updated.",
                                "data": {
                                    id: 10000
                                }
                            };
                            return $q.when(jobUpdatedSuccessResp);
                        } else if (hasErrors) {
                            hasErrors = false;
                            responseObj.status = "INVALID_REQUEST";
                            responseObj.message = "Validation error occurred";
                            return $q.reject(responseObj);
                        }
                    });

                    return {
                        jobs: jobRespObj,
                        jobType: jobType,
                       /* priorities: prioritiesList,*/
                        createNewJobSvc: createNewJobSvc,
                        getJobByIdSvc: getJobByIdSvc,
                        getJobPrioritiesSvc: getJobPrioritiesSvc,
                        updateJobSvc: updateJobSvc,
                        disableUpdateJobStatusIdList: disableUpdateJobStatusIdList
                    };
                });

                $provide.service('mevService', function ($q) {
                    var newZoneAdded = false;
                    var zonesList = [
                        {
                            id: 1,
                            name: "Zone A",
                            description: "Zone A description",
                            geometry: "POLYGON((100.78948977403343 19.699485994162497,100.87738039903343 19.663280219987662,100.77301028184593 19.64776095569737,100.78948977403343 19.699485994162497))"
                        },
                        {
                            id: 2,
                            name: "Zone B",
                            description: "Zone B description",
                            geometry: "POLYGON((100.78948977403343 19.699485994162497,100.87738039903343 19.663280219987662,100.77301028184593 19.64776095569737,100.78948977403343 19.699485994162497))"
                        }
                    ];

                    var getZonesSvc = jasmine.createSpy('getZonesSvc').and.callFake(function () {
                        return $q.when(zonesList);
                    });

                    var createZoneSvc = jasmine.createSpy('createZoneSvc').and.callFake(function () {
                        return $q.when(zoneCreateSuccessResp);
                    });

                    return {
                        newZoneAdded: newZoneAdded,
                        getZonesSvc: getZonesSvc,
                        createZoneSvc: createZoneSvc
                    };
                });
            });
            module('jobs');
        });
        //Mock up for localStorage
        beforeEach(function () {
            var store = {};

            spyOn(localStorage, 'getItem').and.callFake(function (key) {
                return store[key];
            });
            
            spyOn(localStorage, 'removeItem').and.callFake(function (key) {
                delete store[key];
            });
            
            spyOn(localStorage, 'setItem').and.callFake(function (key, value) {
                return store[key] = value + '';
            });
        });

        /* ======================================== Dependency injections =========================================== */
        beforeEach(inject(function (_$injector_) {
            $injector = _$injector_;
        }));

        beforeEach(function (done) {
            sessionSvc = $injector.get('sessionService');
            rootService = $injector.get('rootService');
            cmnSvc = $injector.get('commonService');
            svc = $injector.get('jobsService');
            mevSvc = $injector.get('mevService');
            $q = $injector.get('$q');
            $rootScope = $injector.get('$rootScope');
            $controller = $injector.get('$controller');
            scope = $rootScope.$new();

            vm = $controller('jobCreateController', {
                $scope: scope
            });
            done();
        });


        /* ======================================== Specs  ==================================================== */
        describe('selectJobType', function () {
            it('expect to be defined', function () {
                expect(vm.selectJobType).toBeDefined();
            });

            it('expect default value to be manual', function () {
                expect(vm.misc.formData.type).toEqual('manual');
            });

            it('expect value to be changed clicking on upload option', function () {
                vm.selectJobType('upload');
                expect(vm.misc.formData.type).toEqual('upload');
            });
        });

        describe('createNewJob', function () {
            var jobFormDirectiveObj;
            beforeEach(function () {
                jobFormDirectiveObj = {
                    name: "25 kallang Av Heavy Vehicle illegal parking",
                    code: "112",
                    location: {
                        locationId: 10042
                    },
                    priority: {
                        id: 10001,
                        name: "Medium"
                    },
                    zones: '',
                    duration: "2:0",
                    enforcementDate: "2017-05-11",
                    enforcementEndTime: "15:00",
                    enforcementStartTime: "10:00",
                    remark: "Job Remark"
                };
            });

            it('expect to be defined', function () {
                expect(vm.createNewJob).toBeDefined();
            });
            
             
            it('expect priorities to be correctly populated', function(done){
                scope.$digest();
                expect(svc.priorities).toEqual(priorities);
                done();
            });

            it('expect new job to be created and success modal to open', function () {
                vm.createNewJob(jobFormDirectiveObj);
                scope.$digest();
                expect(cmnSvc.openModal).toHaveBeenCalledWith('success', undefined, jasmine.any(Object));
            });

            it('expect new job to be created and redirects to job details page', function () {
                vm.createNewJob(jobFormDirectiveObj);
                scope.$digest();
                expect(rootService.goToPage).toHaveBeenCalledWith('root.job_detail', 1, undefined, 10000, true);
            });

            it('expect new job to be created if optional attributes are null', function () {
                jobFormDirectiveObj.name = null;
                jobFormDirectiveObj.code = null;
                jobFormDirectiveObj.zones = null;
                jobFormDirectiveObj.remark = null;
                jobFormDirectiveObj.enforcementStartTime = null;
                jobFormDirectiveObj.enforcementEndTime = null;
                vm.createNewJob(jobFormDirectiveObj);
                scope.$digest();
                expect(cmnSvc.openModal).toHaveBeenCalledWith('success', undefined, jasmine.any(Object));
            });

            it('expect error modal to open if any error occurs', function () {
                hasErrors = true;
                vm.createNewJob(jobFormDirectiveObj);
                scope.$digest();
                expect(cmnSvc.processErrorAndShowModal).toHaveBeenCalledWith(jasmine.any(Object));
            });
        });

        describe('update job', function () {
            var jobFormDirectiveObjForUpdate;
            beforeEach(function (done) {
                _$stateParams_ = {
                    dataId: 10000,
                    isEdit: true
                };

                rootService = $injector.get('rootService');
                cmnSvc = $injector.get('commonService');
                svc = $injector.get('jobsService');
                mevSvc = $injector.get('mevService');
                $q = $injector.get('$q');
                $rootScope = $injector.get('$rootScope');
                $controller = $injector.get('$controller');
                scope = $rootScope.$new();
                
                vm = $controller('jobCreateController', {
                    $scope: scope,
                    $stateParams: _$stateParams_
                });
                
                scope.$digest();
                
                jobFormDirectiveObjForUpdate = {
                    name: "25 kallang A Heavy Vehicle illegal parking",
                    code: "PPP333-HV-1",
                    location: {
                        locationId: 10042
                    },
                    priority: {
                        id: 10001,
                        name: "Medium"
                    },
                    zones: {
                        id: 1,
                        name: "Zone A",
                        description: "Zone A description",
                        geometry: "POLYGON((100.78948977403343 19.699485994162497,100.87738039903343 19.663280219987662,100.77301028184593 19.64776095569737,100.78948977403343 19.699485994162497))"
                    },
                    duration: "2:0",
                    enforcementDate: "2017-05-11",
                    enforcementEndTime: "12:00",
                    enforcementStartTime: "10:00",
                    enforcementEndTime1: "09:00",
                    enforcementStartTime1: "08:00",
                    enforcementEndTime2: "16:30",
                    enforcementStartTime2: "14:00",
                    remark: "Job Remark"
                };

                done();
            });

            it('expect isEdit param to be defined and true', function () {
                expect(vm.formObj.isEdit).toBeDefined();
                expect(vm.formObj.isEdit).toEqual(true);
            });

            it('expect page header and submit button to be updated', function () {
                expect(vm.formObj.header).toEqual('JOB_FORM.UPDATE_MANUAL_JOB');
                expect(vm.formObj.submitFormBtnLbl).toEqual('JOB_FORM.BUTTONS.UPDATE_JOB');
            });
            
            it('expect to populate vm.misc.formData.jobDetails with job to be updated', function () {
                expect(vm.misc.formData.jobDetails.name).toEqual(jobRespObj.name);
                expect(vm.misc.formData.jobDetails.code).toEqual(jobRespObj.code);
                expect(vm.misc.formData.jobDetails.location).toEqual(jobRespObj.location);
                expect(vm.misc.formData.jobDetails.priority).toEqual(jobRespObj.priority);
                expect(vm.misc.formData.jobDetails.zones).toEqual(jobRespObj.zones);
                expect(vm.misc.formData.jobDetails.duration).toEqual(jobRespObj.duration);
                expect(vm.misc.formData.jobDetails.enforcementDate).toEqual(jobRespObj.enforcementDate);
                expect(vm.misc.formData.jobDetails.enforcementEndTime).toEqual(jobRespObj.enforcementEndTime);
                expect(vm.misc.formData.jobDetails.enforcementStartTime).toEqual(jobRespObj.enforcementStartTime);
                expect(vm.misc.formData.jobDetails.remark).toEqual(jobRespObj.remark);
            });
            
            it('expect to update existing job and success modal to open',function(){
                vm.createNewJob(jobFormDirectiveObjForUpdate);
                scope.$digest();
                expect(cmnSvc.openModal).toHaveBeenCalledWith('success', undefined, jasmine.any(Object));
            });
            
            it('expect to redirect to job details page after successful update', function(){
                vm.createNewJob(jobFormDirectiveObjForUpdate);
                scope.$digest();
                expect(rootService.goToPage).toHaveBeenCalledWith('root.job_detail', 1, 10000, 10000, true);
            });
            
            it('expect error modal to open if any error occurs during update job', function () {
                hasErrors = true;
                vm.createNewJob(jobFormDirectiveObjForUpdate);
                scope.$digest();
                expect(cmnSvc.processErrorAndShowModal).toHaveBeenCalledWith(jasmine.any(Object));
            });
            
            it('expect to update job if optional attributes are null', function () {
                jobFormDirectiveObjForUpdate.name = null;
                jobFormDirectiveObjForUpdate.code = null;
                jobFormDirectiveObjForUpdate.zones = null;
                jobFormDirectiveObjForUpdate.remark = null;
                jobFormDirectiveObjForUpdate.enforcementStartTime = null;
                jobFormDirectiveObjForUpdate.enforcementEndTime = null;
                vm.createNewJob(jobFormDirectiveObjForUpdate);
                scope.$digest();
                expect(cmnSvc.openModal).toHaveBeenCalledWith('success', undefined, jasmine.any(Object));
                expect(rootService.goToPage).toHaveBeenCalledWith('root.job_detail', 1, 10000, 10000, true);
            });
            
            describe('when job status is \'Missed\'', function () {
                beforeEach(function () {
                     _$stateParams_ = {
                         dataId: 10000,
                         isEdit: true
                     };
                    jobRespObj.jobStatus = {
                        "id": 10008,
                        "name": "Missed"
                    };
                    vm = $controller('jobCreateController', {
                        $scope: scope,
                        $stateParams: _$stateParams_
                    });
                });
                
                it('expect information modal to show', function () {
                    scope.$digest();
                    expect(cmnSvc.openModal).toHaveBeenCalledWith('information', undefined, jasmine.any(Object));
                });
            });
            
        });
        
        describe('error during initialization of job controller', function () {
            beforeEach(function () {
                hasErrors = true;
                _$stateParams_ = {
                    dataId: 10001,
                    isEdit: true
                };
                vm = $controller('jobCreateController', {
                    $scope: scope,
                    $stateParams: _$stateParams_
                });
            });

            it('expect to show error modal', function () {
                scope.$digest();
                expect(cmnSvc.openModal).toHaveBeenCalledWith('error', undefined, jasmine.any(Object));
            });
        });
        
        describe('create job from calendar', function () {
            beforeEach(function () {
                var calendarObj = {
                    end: 1498048200,
                    enforcementDate: moment('2017-06-21'),
                    resourceId: "10000",
                    start: 1498047300
                };
                _$stateParams_ = {
                    dataId: 10001,
                    isEdit: true
                };
                localStorage.setItem('create_job_from_calendar', JSON.stringify(calendarObj));
                vm = $controller('jobCreateController', {
                    $scope: scope,
                    $stateParams: _$stateParams_
                });
            });
            
            it('expect to populate controller object with calendar data', function(){
                expect(vm.misc.formData.jobDetails.enforcementDate).toEqual('2017-06-21');
                expect(vm.misc.formData.jobDetails.duration).toEqual(15);
                expect(vm.misc.formData.calendarJobDetails.resourceId).toEqual("10000");
            });
            
            it('expect new job to be created and success modal to open', function () {
                var jobFormDirectiveObj = {
                    name: "25 kallang Av Heavy Vehicle illegal parking",
                    code: "112",
                    location: {
                        locationId: 10042
                    },
                    priority: {
                        id: 10001,
                        name: "Medium"
                    },
                    enforcementEndTime: "15:00",
                    enforcementStartTime: "10:00",
                    remark: "Job Remark"
                };
                vm.createNewJob(jobFormDirectiveObj);
                scope.$digest();
                expect(cmnSvc.openModal).toHaveBeenCalledWith('success', undefined, jasmine.any(Object));
            });
            
            it('expect localStorage value set to undefined after controller variable update', function(){
                expect(localStorage.getItem('create_job_from_calendar')).toEqual("undefined");
            });
        });
    });
})();