'use strict';

describe('specialEventController', function () {

    /* ======================================== App module definition  ==================================================== */
    beforeEach(module('app'));

    /* ======================================== Injection var definition  ==================================================== */
    var $injector, sessionSvc, cmnSvc, svc, $q, $rootScope, $controller, vm;

    /* ======================================== Global var definition  ==================================================== */
    var errorRespObj, isApiFailure = false;

    /* ======================================== Service & other modules definitions  ==================================================== */
    beforeEach(function () {

        module(function ($provide) {

            $provide.service('sessionService', function () {

                var stateObj = {
                    leftMenuItems: [],
                    leftSideMenuStates: {},
                    toOpenTab: {}
                }

                var permissionObj = {
                    permissions: {
                        special_events_create: true,
                        special_events_update: true,
                        special_events_destroy: true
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

            $provide.service('commonService', function () {

                var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                    if (obj === null || obj === undefined)
                        return false;
                    else
                        return true;
                });

                var loadingMode = jasmine.createSpy('loadingMode');

                var openModal = jasmine.createSpy('openModal');

                return {
                    isObjPresent: isObjPresent,
                    loadingMode: loadingMode,
                    openModal: openModal
                };
            });

            $provide.service('specialEventService', function ($q) {
                var specialEventsList = [
                    {
                        id: 10000,
                        name: "YOG2017",
                        eventType: "Sports",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: "2017-04-01",
                        endDate: "2018-04-01",
                        startTime: "10:00",
                        endTime: "15:00",
                        activeDays: "1010101",
                        remarks: "Heavy traffic expected"
                    },
                    {
                        id: 10001,
                        name: "Friday Prayer",
                        eventType: "Religion",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: null,
                        endDate: null,
                        startTime: "16:30",
                        endTime: "17:30",
                        activeDays: "0000100",
                        remarks: "Medium traffic expected"
                    },
                    {
                        id: 10002,
                        name: "Friday Prayer",
                        eventType: "Religion",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: "2017-05-01",
                        endDate: "2018-06-01",
                        startTime: null,
                        endTime: null,
                        activeDays: "0000100",
                        remarks: "Medium traffic expected"
                    },
                    {
                        id: 10003,
                        name: "Friday Prayer",
                        eventType: "Religion",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: null,
                        endDate: null,
                        startTime: null,
                        endTime: null,
                        activeDays: "0000100",
                        remarks: "Medium traffic expected"
                    },
                    {
                        id: 10004,
                        name: "Friday Prayer",
                        eventType: "Religion",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: null,
                        endDate: "2018-12-31",
                        startTime: "23:00",
                        endTime: null,
                        activeDays: "0000100",
                        remarks: "Medium traffic expected"
                    }
                ];
                errorRespObj = {
                    "status": "UNKNOWN_ERROR",
                    "message": null,
                    "data": null
                }

                var getSpecialEventsSvc = jasmine.createSpy('getSpecialEventsSvc').and.callFake(function () {
                    if (!isApiFailure) {
                        return $q.when(specialEventsList);
                    } else {
                        return $q.reject(errorRespObj)
                    }
                });

                return {
                    getSpecialEventsSvc: getSpecialEventsSvc
                };
            });
        });

        module('specialEvent');
    });

    /* ======================================== Injector definition  ==================================================== */
    beforeEach(inject(function (_$injector_) {
        $injector = _$injector_;
    }));

    /* ======================================== Dependency injections & spies setup  ==================================================== */
    beforeEach(function (done) {
        svc = $injector.get('specialEventService');
        sessionSvc = $injector.get('sessionService');
        cmnSvc = $injector.get('commonService');
        $q = $injector.get('$q');
        $rootScope = $injector.get('$rootScope');
        $controller = $injector.get('$controller');

        vm = $controller('specialEventController', {
            $scope: $rootScope.$new(),
        });
        $rootScope.$digest();

        done();
    });

    /* ======================================== Specs  ==================================================== */
    describe('when special event list view is activated', function () {

        it('expect to set vm.misc.dataTableObj.type to specialEvents', function () {
            expect(vm.misc.dataTableObj.type).toEqual('specialEvents');
        });

        it('expect to set vm.misc.dataTableObj.titleList to special events label', function () {
            expect(vm.misc.dataTableObj.titleList).toEqual({
                allSpecialEvents: 'SPECIAL_EVENTS.SPECIAL_EVENTS_LABEL'
            });
        });

        it('expect to call getSpecialEventsSvc', function () {
            expect(svc.getSpecialEventsSvc).toHaveBeenCalled();
        });

        describe('when getSpecialEventsSvc succeeds', function () {

            it('expect to populate vm.misc.dataTableObj.list with special events list', function (done) {
                var expectedResponse = [
                    {
                        id: 10000,
                        name: "YOG2017",
                        eventType: "Sports",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: "2017-04-01",
                        endDate: "2018-04-01",
                        startTime: "10:00",
                        endTime: "15:00",
                        activeDays: "1010101",
                        remarks: "Heavy traffic expected",
                        activePeriod: 'From 2017-04-01 To 2018-04-01 ',
                        activePeriodTime: 'From 10:00 To 15:00'
                    },
                    {
                        id: 10001,
                        name: "Friday Prayer",
                        eventType: "Religion",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: null,
                        endDate: null,
                        startTime: "16:30",
                        endTime: "17:30",
                        activeDays: "0000100",
                        remarks: "Medium traffic expected",
                        activePeriod: '',
                        activePeriodTime: 'From 16:30 To 17:30'
                    },
                    {
                        id: 10002,
                        name: "Friday Prayer",
                        eventType: "Religion",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: "2017-05-01",
                        endDate: "2018-06-01",
                        startTime: null,
                        endTime: null,
                        activeDays: "0000100",
                        remarks: "Medium traffic expected",
                        activePeriod: 'From 2017-05-01 To 2018-06-01 ',
                        activePeriodTime: ''
                    },
                    {
                        id: 10003,
                        name: "Friday Prayer",
                        eventType: "Religion",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: null,
                        endDate: null,
                        startTime: null,
                        endTime: null,
                        activeDays: "0000100",
                        remarks: "Medium traffic expected",
                        activePeriod: '',
                        activePeriodTime: ''
                    },
                    {
                        id: 10004,
                        name: "Friday Prayer",
                        eventType: "Religion",
                        address: "25 Kallang Avenue",
                        geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                        startDate: null,
                        endDate: "2018-12-31",
                        startTime: "23:00",
                        endTime: null,
                        activeDays: "0000100",
                        remarks: "Medium traffic expected",
                        activePeriod: 'To 2018-12-31 ',
                        activePeriodTime: 'From 23:00 '
                    }
                ];
                expect(vm.misc.dataTableObj.list.length).toEqual(5);
                expect(vm.misc.dataTableObj.list).toEqual(expectedResponse);
                done();
            });

        });

        describe('when getSpecialEventsSvc fails', function () {

            beforeEach(function (done) {
                isApiFailure = true;
                vm = $controller('specialEventController', {
                    $scope: $rootScope.$new(),
                });
                $rootScope.$digest();
                done();
            });

            afterEach(function () {
                isApiFailure = false;
            });

            it('expect to display error message popup', function (done) {
                var dataObj = {
                    msgList: [JSON.stringify(errorRespObj)],
                    okBtn: jasmine.any(Function)
                }
                expect(cmnSvc.openModal).toHaveBeenCalledWith('error', undefined, dataObj);
                done();
            });

        });

    });

});
