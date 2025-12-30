'use strict';

describe('specialEventCreateController', function () {

    /* ======================================== App module definition  ==================================================== */
    beforeEach(module('app'));

    /* ======================================== Injection var definition  ==================================================== */
    var $injector, sessionSvc, cmnSvc, rootSvc, evntSvc, svc, stateParams, $q, $rootScope, scope, $controller, vm, $translate, translationHelper;

    /* ======================================== Global var definition  ==================================================== */
    var getSpecialEventByIdSvcResp, createSpecialEventSvcResp, updateSpecialEventSvcResp, errorRespObj, isApiFailure = false;

    /* ======================================== Service & other modules definitions  ==================================================== */
    beforeEach(function () {

        module(function ($provide) {

            $provide.service('sessionService', function () {

                var stateObj = {
                    leftMenuItems: [],
                    leftSideMenuStates: {},
                    toOpenTab: {}
                }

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
                    isUserLoggedIn: isUserLoggedIn
                };
            });

            $provide.service('commonService', function () {

                var isObjPresent = jasmine.createSpy('isObjPresent').and.callFake(function (obj) {
                    if (obj === null || obj === undefined || obj === '')
                        return false;
                    else if (Object.prototype.toString.call(obj) == '[object Array]' && obj.length == 0)
                        return false;
                    else
                        return true;
                });

                var loadingMode = jasmine.createSpy('loadingMode');

                var openModal = jasmine.createSpy('openModal');
                
                var processErrorAndShowModal = jasmine.createSpy('processErrorAndShowModal').and.callFake(function (err) {
                    openModal();
                });

                var validateDateTimeFormat = jasmine.createSpy('validateDateTimeFormat').and.callFake(function (datetime, format) {
                    return moment(datetime, format, true).isValid();
                });

                var validateDateRange = jasmine.createSpy('validateDateRange').and.callFake(function (startDate, endDate, format = 'YYYY-MM-DD') {
                    var dateObj = {};
                    dateObj.startDate = moment(startDate).format(format);
                    dateObj.endDate = moment(endDate).format(format);
                    return moment(dateObj.endDate).isSameOrAfter(dateObj.startDate, 'day');
                });

                var validateTimeRange = jasmine.createSpy('validateTimeRange').and.callFake(function (startTime, endTime, format = 'HH:mm') {
                    var timeObj = {};
                    timeObj.startTime = moment(startTime, format).format('YYYY-MM-DD ' + format);
                    timeObj.endTime = moment(endTime, format).format('YYYY-MM-DD ' + format);
                    return moment(timeObj.endTime).isAfter(timeObj.startTime, 'min');
                });

                var getObjType = jasmine.createSpy('getObjType').and.callFake(function (obj) {
                    var prop = {
                        '[object Object]': 'object',
                        '[object Array]': 'array',
                        '[object String]': 'string'
                    }
                    return prop[Object.prototype.toString.call(obj)];
                });

                var formatTimeFieldWithPadding = jasmine.createSpy('formatTimeFieldWithPadding').and.callFake(function (time) {
                    var time = (isNaN(time) || time == '') ? 0 : time;

                    if (time < 10) {
                        return '0' + parseInt(time);
                    } else {
                        return time;
                    }
                });

                var dateRangeValidation = jasmine.createSpy('dateRangeValidation').and.callFake(function (startDate, endDate) {
                    if (isObjPresent(startDate) && isObjPresent(endDate)) {
                        var dateObj = {};
                        dateObj.start_date = moment(startDate).format('YYYY-MM-DD');
                        dateObj.end_date = moment(endDate).format('YYYY-MM-DD');
                        return moment(dateObj.end_date).isSameOrAfter(dateObj.start_date, 'day');
                    }
                });

                var isPastTime = jasmine.createSpy('isPastTime');

                return {
                    isObjPresent: isObjPresent,
                    loadingMode: loadingMode,
                    openModal: openModal,
                    processErrorAndShowModal: processErrorAndShowModal,
                    validateDateTimeFormat: validateDateTimeFormat,
                    validateDateRange: validateDateRange,
                    validateTimeRange: validateTimeRange,
                    formatTimeFieldWithPadding: formatTimeFieldWithPadding,
                    dateRangeValidation: dateRangeValidation,
                    getObjType: getObjType,
                    isPastTime: isPastTime
                };

            });

            $provide.service('rootService', function () {

                var goToPage = jasmine.createSpy('goToPage');

                return {
                    goToPage: goToPage
                };

            });

            $provide.service('eventsService', function () {

                var event_stateModified = jasmine.createSpy('event_stateModified');

                return {
                    event_stateModified: event_stateModified
                }

            });

            $provide.service('specialEventService', function ($q) {

                var specialEvents = {};

                var getSpecialEventByIdSvc = jasmine.createSpy('getSpecialEventByIdSvc').and.callFake(function () {
                    if (!isApiFailure) {
                        svc.specialEvents[getSpecialEventByIdSvcResp.id] = getSpecialEventByIdSvcResp;
                        return $q.when(getSpecialEventByIdSvcResp);
                    } else {
                        return $q.reject(errorRespObj);
                    }
                });

                var createSpecialEventSvc = jasmine.createSpy('createSpecialEventSvc').and.callFake(function () {
                    if (!isApiFailure) {
                        return $q.when(createSpecialEventSvcResp);
                    } else {
                        return $q.reject(errorRespObj);
                    }
                });

                var updateSpecialEventSvc = jasmine.createSpy('updateSpecialEventSvc').and.callFake(function () {
                    if (!isApiFailure) {
                        return $q.when(updateSpecialEventSvcResp);
                    } else {
                        return $q.reject(errorRespObj);
                    }
                });

                return {
                    specialEvents: specialEvents,
                    getSpecialEventByIdSvc: getSpecialEventByIdSvc,
                    createSpecialEventSvc: createSpecialEventSvc,
                    updateSpecialEventSvc: updateSpecialEventSvc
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
        evntSvc = $injector.get('eventsService');
        rootSvc = $injector.get('rootService');
        stateParams = $injector.get('$stateParams');
        $q = $injector.get('$q');
        $rootScope = $injector.get('$rootScope');
        scope = $rootScope.$new();
        $controller = $injector.get('$controller');
        $translate = $injector.get('$translate');
        translationHelper = $injector.get('translationHelper');

        vm = $controller('specialEventCreateController', {
            $scope: scope,
            $stateParams: stateParams
        });
        scope.$digest();

        done();
    });

    /* ======================================== Specs  ==================================================== */
    describe('isNotEmptyValidation', function () {

        it('expect to be defined', function () {
            expect(vm.isNotEmptyValidation).toBeDefined();
        });

        describe('when submit button has been triggered', function () {

            beforeEach(function () {
                vm.specialEventFormObj.misc.isSubmitBtnTriggered = true;
                cmnSvc.isObjPresent.calls.reset();
            });

            it('expect to call isObjPresent', function () {
                var obj;
                vm.isNotEmptyValidation(obj)
                expect(cmnSvc.isObjPresent).toHaveBeenCalledWith(obj);
            });

            describe('when argument object is empty', function () {

                it('expect to return false', function () {
                    var obj;

                    obj = null;
                    expect(vm.isNotEmptyValidation(obj)).toBeFalsy();

                    obj = undefined;
                    expect(vm.isNotEmptyValidation(obj)).toBeFalsy();

                    obj = null;
                    expect(vm.isNotEmptyValidation(obj)).toBeFalsy();

                    obj = '';
                    expect(vm.isNotEmptyValidation(obj)).toBeFalsy();
                });

            });

            describe('when argument object is not empty', function () {

                it('expect to return true', function () {
                    var obj;

                    obj = "YOG2017";
                    expect(vm.isNotEmptyValidation(obj)).toBeTruthy();

                    obj = "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))";
                    expect(vm.isNotEmptyValidation(obj)).toBeTruthy();
                });

            });

        });

        describe('when submit button has not been triggered', function () {

            beforeEach(function () {
                vm.specialEventFormObj.misc.isSubmitBtnTriggered = false;
                cmnSvc.isObjPresent.calls.reset();
            });

            it('expect to not call isObjPresent', function () {
                var obj;
                vm.isNotEmptyValidation(obj);
                expect(cmnSvc.isObjPresent).not.toHaveBeenCalled();
            });

            describe('when argument object is empty', function () {

                it('expect to return false', function () {
                    var obj;

                    obj = null;
                    expect(vm.isNotEmptyValidation(obj)).toBeTruthy();

                    obj = undefined;
                    expect(vm.isNotEmptyValidation(obj)).toBeTruthy();

                    obj = null;
                    expect(vm.isNotEmptyValidation(obj)).toBeTruthy();

                    obj = '';
                    expect(vm.isNotEmptyValidation(obj)).toBeTruthy();
                });

            });

            describe('when argument object is not empty', function () {

                it('expect to return false', function () {
                    var obj;

                    obj = "YOG2017";
                    expect(vm.isNotEmptyValidation(obj)).toBeTruthy();

                    obj = "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))";
                    expect(vm.isNotEmptyValidation(obj)).toBeTruthy();
                });

            });

        });

    });

    describe('resetPolygon', function () {

        it('expect to be defined', function () {
            expect(vm.resetPolygon).toBeDefined();
        });

        it('expect to broadcast event reset_polygon_drawing', function () {
            spyOn(scope, '$broadcast');
            vm.resetPolygon();
            expect(scope.$broadcast).toHaveBeenCalledWith('reset_polygon_drawing');
        });

    });

    describe('cancelForm', function () {

        it('expect to be defined', function () {
            expect(vm.cancelForm).toBeDefined();
        });

        it('expect to display confirmation popup', function () {
            vm.cancelForm();
            var dataObj = {
                msgList: ['are you sure you want to exit this form?'],
                yesBtn: jasmine.any(Function),
                noBtn: jasmine.any(Function)
            };
            expect(cmnSvc.openModal).toHaveBeenCalledWith('alert', undefined, dataObj);
        });

    });

    describe('submitForm', function () {

        it('expect to be defined', function () {
            expect(vm.submitForm).toBeDefined();
        });

        it('expect to set isSubmitBtnTriggered to true', function () {
            vm.specialEventFormObj.misc.isSubmitBtnTriggered = false;
            vm.submitForm();
            expect(vm.specialEventFormObj.misc.isSubmitBtnTriggered).toBeTruthy();
        });

        describe('form validations', function () {

            afterEach(function () {
                vm.specialEventFormObj.startDate.isFormatValid = true;
                vm.specialEventFormObj.endDate.isFormatValid = true;
                vm.specialEventFormObj.endDate.isRangeValid = true;
                vm.specialEventFormObj.startTime.isFormatValid = true;
                vm.specialEventFormObj.endTime.isFormatValid = true;
                vm.specialEventFormObj.endTime.isRangeValid = true;
                vm.specialEventFormObj.misc.hasErrors = false;
            })

            describe('date format validations', function () {

                describe('when start date form field is not empty', function () {

                    it('expect to validate start date format', function () {
                        vm.specialEventFormObj.startDate.value = '2017-05-01';
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).toHaveBeenCalledWith(vm.specialEventFormObj.startDate.value, 'YYYY-MM-DD');
                    });

                    describe('when start date format is valid', function () {

                        it('expect to set startDate\'s isFormatValid property to true', function () {
                            vm.specialEventFormObj.startDate.value = '2017-05-01';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.startDate.isFormatValid).toBeTruthy();
                        });

                    });

                    describe('when start date format is invalid', function () {

                        it('expect to set startDate\'s isFormatValid property to false', function () {
                            vm.specialEventFormObj.startDate.value = '01-05-2017';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.startDate.isFormatValid).toBeFalsy();

                            vm.specialEventFormObj.startDate.value = '1495766917';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.startDate.isFormatValid).toBeFalsy();
                        });

                        it('expect to set form\'s hasErrors property to true', function () {
                            vm.specialEventFormObj.eventName.value = 'YOG2017';
                            vm.specialEventFormObj.eventType.value = 'Sports';
                            vm.specialEventFormObj.geometry.value = [
                                [103.9911460874282, 1.383284636194469],
                                [103.99698257424461, 1.380195629875457],
                                [103.9911460874282, 1.383284636194469]
                            ];
                            vm.specialEventFormObj.startDate.value = '01-05-2017';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.startDate.isFormatValid).toBeFalsy();
                            expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();
                        });

                    });

                });

                describe('when start date form field is empty', function () {

                    it('expect to skip start date format validation', function () {
                        vm.specialEventFormObj.startDate.value = null;
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startDate.value = undefined;
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startDate.value = '';
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();
                    });

                });

                describe('when end date form field is not empty', function () {

                    it('expect to validate end date format', function () {
                        vm.specialEventFormObj.endDate.value = '2017-05-01';
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).toHaveBeenCalledWith(vm.specialEventFormObj.endDate.value, 'YYYY-MM-DD');
                    });

                    describe('when end date format is valid', function () {

                        it('expect to set endDate\'s isFormatValid property to true', function () {
                            vm.specialEventFormObj.endDate.value = '2017-05-01';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endDate.isFormatValid).toBeTruthy();
                        });

                    });

                    describe('when end date format is invalid', function () {

                        it('expect to set endDate\'s isFormatValid property to false', function () {
                            vm.specialEventFormObj.endDate.value = '01-05-2017';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endDate.isFormatValid).toBeFalsy();

                            vm.specialEventFormObj.endDate.value = '1495766917';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endDate.isFormatValid).toBeFalsy();
                        });

                        it('expect to set form\'s hasErrors property to true', function () {
                            vm.specialEventFormObj.eventName.value = 'YOG2017';
                            vm.specialEventFormObj.eventType.value = 'Sports';
                            vm.specialEventFormObj.geometry.value = [
                                [103.9911460874282, 1.383284636194469],
                                [103.99698257424461, 1.380195629875457],
                                [103.9911460874282, 1.383284636194469]
                            ];
                            vm.specialEventFormObj.endDate.value = '1495766917';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endDate.isFormatValid).toBeFalsy();
                            expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();
                        });

                    });

                });

                describe('when end date form field is empty', function () {

                    it('expect to skip end date format validation', function () {
                        vm.specialEventFormObj.endDate.value = null;
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();

                        vm.specialEventFormObj.endDate.value = undefined;
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();

                        vm.specialEventFormObj.endDate.value = '';
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();
                    });

                });

            });

            describe('date range validation', function () {

                describe('when start and end date form fields are not empty', function () {

                    it('expect not to validate date range when dates are in past', function () {
                        vm.specialEventFormObj.startDate.value = '2017-05-01';
                        vm.specialEventFormObj.endDate.value = '2018-05-01';
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).not.toHaveBeenCalledWith(vm.specialEventFormObj.startDate.value, vm.specialEventFormObj.endDate.value);
                    });

                    it('expect to validate date range when dates are in future', function () {
                        vm.specialEventFormObj.startDate.value = moment().format('YYYY-MM-DD');
                        vm.specialEventFormObj.endDate.value = (moment().add(14, 'day')).format('YYYY-MM-DD');
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).toHaveBeenCalledWith(vm.specialEventFormObj.startDate.value, vm.specialEventFormObj.endDate.value);
                    });

                    it('expect to set startDate\'s isPastDate property to true', function () {
                        vm.specialEventFormObj.startDate.value = (moment().subtract(1, 'day')).format('YYYY-MM-DD');
                        vm.specialEventFormObj.endDate.value = moment().format('YYYY-MM-DD');
                        vm.submitForm();
                        expect(vm.specialEventFormObj.startDate.isPastDate).toBeTruthy();
                    });

                    describe('when end date is after start date', function () {

                        it('expect to set endDate\'s isRangeValid property to true', function () {
                            vm.specialEventFormObj.startDate.value = moment().format('YYYY-MM-DD');
                            vm.specialEventFormObj.endDate.value = (moment().add(14, 'day')).format('YYYY-MM-DD');
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endDate.isRangeValid).toBeTruthy();
                        });

                    });

                    describe('when end date is in past date', function () {

                        it('expect to set endDate\'s isPastDate property to true', function () {
                            vm.specialEventFormObj.startDate.value = moment().format('YYYY-MM-DD');
                            vm.specialEventFormObj.endDate.value = (moment().subtract(14, 'day')).format('YYYY-MM-DD');
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endDate.isPastDate).toBeTruthy();
                        });

                    });

                    describe('when end date is same as start date', function () {

                        it('expect to set endDate\'s isRangeValid property to true', function () {
                            vm.specialEventFormObj.startDate.value = moment().format('YYYY-MM-DD');
                            vm.specialEventFormObj.endDate.value = moment().format('YYYY-MM-DD');
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endDate.isRangeValid).toBeTruthy();
                        });

                    });

                    describe('when end date is before start date', function () {

                        it('expect to set endDate\'s isRangeValid property to false', function () {
                            vm.specialEventFormObj.startDate.value = (moment().add(10, 'day')).format('YYYY-MM-DD');
                            vm.specialEventFormObj.endDate.value = (moment().add(5, 'day')).format('YYYY-MM-DD');
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endDate.isRangeValid).toBeFalsy();
                        });

                        it('expect to set form\'s hasErrors property to true', function () {
                            vm.specialEventFormObj.eventName.value = 'YOG2017';
                            vm.specialEventFormObj.eventType.value = 'Sports';
                            vm.specialEventFormObj.geometry.value = [
                                [103.9911460874282, 1.383284636194469],
                                [103.99698257424461, 1.380195629875457],
                                [103.9911460874282, 1.383284636194469]
                            ];
                            vm.specialEventFormObj.startDate.value = (moment().add(10, 'day')).format('YYYY-MM-DD');
                            vm.specialEventFormObj.endDate.value = (moment().add(5, 'day')).format('YYYY-MM-DD');
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endDate.isRangeValid).toBeFalsy();
                            expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();
                        });

                    });

                });

                describe('when start date form field is empty', function () {

                    it('expect to skip date range validation', function () {
                        vm.specialEventFormObj.endDate.value = '2017-05-01';

                        vm.specialEventFormObj.startDate.value = null;
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startDate.value = undefined;
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startDate.value = '';
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).not.toHaveBeenCalled();
                    });

                });

                describe('when end date form field is empty', function () {

                    it('expect to skip date range validation', function () {
                        vm.specialEventFormObj.startDate.value = '2017-05-01';

                        vm.specialEventFormObj.endDate.value = null;
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.endDate.value = undefined;
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.endDate.value = '';
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).not.toHaveBeenCalled();
                    });

                });

                describe('when start and end date form fields are empty', function () {

                    it('expect to skip date range validation', function () {
                        vm.specialEventFormObj.startDate.value = null;
                        vm.specialEventFormObj.endDate.value = null;
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startDate.value = undefined;
                        vm.specialEventFormObj.endDate.value = undefined;
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startDate.value = '';
                        vm.specialEventFormObj.endDate.value = '';
                        vm.submitForm();
                        expect(cmnSvc.validateDateRange).not.toHaveBeenCalled();
                    })

                });

            });

            describe('time format validations', function () {

                describe('when start time form field is not empty', function () {

                    it('expect to validate start time format', function () {
                        vm.specialEventFormObj.startTime.timeHr = '10';
                        vm.specialEventFormObj.startTime.timeMin = '00';
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).toHaveBeenCalledWith(vm.specialEventFormObj.startTime.value, 'HH:mm');
                    });

                    describe('when start time format is valid', function () {

                        it('expect to set startTime\'s isFormatValid property to true', function () {
                            vm.specialEventFormObj.startTime.timeHr = '10';
                            vm.specialEventFormObj.startTime.timeMin = '00';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.startTime.isFormatValid).toBeTruthy();
                        });

                    });

                    describe('when start time format is invalid', function () {
                        it('expect to set startTime\'s isFormatValid property to false', function () {
                            vm.specialEventFormObj.startTime.timeHr = '10';
                            vm.specialEventFormObj.startTime.timeMin = '60';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.startTime.isFormatValid).toBeFalsy();

                            vm.specialEventFormObj.startTime.timeHr = '14957';
                            vm.specialEventFormObj.startTime.timeMin = '66917';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.startTime.isFormatValid).toBeFalsy();
                        });

                        it('expect to set form\'s hasErrors property to true', function () {
                            vm.specialEventFormObj.eventName.value = 'YOG2017';
                            vm.specialEventFormObj.eventType.value = 'Sports';
                            vm.specialEventFormObj.geometry.value = [
                                [103.9911460874282, 1.383284636194469],
                                [103.99698257424461, 1.380195629875457],
                                [103.9911460874282, 1.383284636194469]
                            ];
                            vm.specialEventFormObj.startTime.timeHr = '14';
                            vm.specialEventFormObj.startTime.timeMin = '60';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.startTime.isFormatValid).toBeFalsy();
                            expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();
                        });

                    });

                });

                describe('when start time form field is empty', function () {

                    it('expect to skip start time format validation', function () {
                        vm.specialEventFormObj.startTime.value = null;
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startTime.value = undefined;
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startTime.value = '';
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();
                    });

                });

                describe('when end time form field is not empty', function () {

                    it('expect to validate end time format', function () {
                        vm.specialEventFormObj.endTime.timeHr = '23';
                        vm.specialEventFormObj.endTime.timeMin = '59';
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).toHaveBeenCalledWith(vm.specialEventFormObj.endTime.value, 'HH:mm');
                    });

                    describe('when end time format is valid', function () {

                        it('expect to set endTime\'s isFormatValid property to true', function () {
                            vm.specialEventFormObj.endTime.timeHr = '23';
                            vm.specialEventFormObj.endTime.timeMin = '59';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endTime.isFormatValid).toBeTruthy();
                        });

                    });

                    describe('when end time format is invalid', function () {

                        it('expect to set endTime\'s isFormatValid property to false', function () {
                            vm.specialEventFormObj.endTime.timeHr = '23';
                            vm.specialEventFormObj.endTime.timeMin = '60';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endTime.isFormatValid).toBeFalsy();

                            vm.specialEventFormObj.endTime.timeHr = '27';
                            vm.specialEventFormObj.endTime.timeMin = '59';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endTime.isFormatValid).toBeFalsy();

                            vm.specialEventFormObj.endTime.timeHr = '223';
                            vm.specialEventFormObj.endTime.timeMin = '539';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endTime.isFormatValid).toBeFalsy();
                        });

                        it('expect to set form\'s hasErrors property to true', function () {
                            vm.specialEventFormObj.eventName.value = 'YOG2017';
                            vm.specialEventFormObj.eventType.value = 'Sports';
                            vm.specialEventFormObj.geometry.value = [
                                [103.9911460874282, 1.383284636194469],
                                [103.99698257424461, 1.380195629875457],
                                [103.9911460874282, 1.383284636194469]
                            ];
                            vm.specialEventFormObj.endTime.timeHr = '23';
                            vm.specialEventFormObj.endTime.timeMin = '80';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endTime.isFormatValid).toBeFalsy();
                            expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();
                        });

                    });

                });

                describe('when end time form field is empty', function () {

                    it('expect to skip end time format validation', function () {
                        vm.specialEventFormObj.endTime.value = null;
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();

                        vm.specialEventFormObj.endTime.value = undefined;
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();

                        vm.specialEventFormObj.endTime.value = '';
                        vm.submitForm();
                        expect(cmnSvc.validateDateTimeFormat).not.toHaveBeenCalled();
                    });

                });

            });

            describe('time range validation', function () {

                describe('when start and end time form fields are not empty', function () {

                    it('expect to validate time range', function () {
                        const nextDay = (moment().add(1, 'day')).format('YYYY-MM-DD');
                        vm.specialEventFormObj.startTime.timeHr = moment(`${nextDay} 10:00`, 'YYYY-MM-DD HH:mm').format('HH');
                        vm.specialEventFormObj.startTime.timeMin = moment(`${nextDay} 10:00`, 'YYYY-MM-DD HH:mm').format('mm')
                        vm.specialEventFormObj.startTime.value = moment(`${nextDay} 10:00`, 'YYYY-MM-DD HH:mm').format('HH:mm');

                        vm.specialEventFormObj.endTime.timeHr = moment(`${nextDay} 11:00`, 'YYYY-MM-DD HH:mm').format('HH');
                        vm.specialEventFormObj.endTime.timeMin = moment(`${nextDay} 11:00`, 'YYYY-MM-DD HH:mm').format('mm');   
                        vm.specialEventFormObj.endTime.value = moment(`${nextDay} 11:00`, 'YYYY-MM-DD HH:mm').format('HH:mm');
                        vm.submitForm();
                        expect(cmnSvc.validateTimeRange).toHaveBeenCalledWith(vm.specialEventFormObj.startTime.value, vm.specialEventFormObj.endTime.value);
                    });

                    describe('when end time is after start time', function () {

                        it('expect to set endTime\'s isRangeValid property to true', function () {
                            vm.specialEventFormObj.startTime.value = '13:14';
                            vm.specialEventFormObj.endTime.value = '13:15';
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endDate.isRangeValid).toBeTruthy();
                        });

                    });

                    describe('when end time is same as start time', function () {

                        it('expect to set endTime\'s isRangeValid property to true', function () {
                            const nextDay = (moment().add(1, 'day')).format('YYYY-MM-DD');
                            vm.specialEventFormObj.startTime.timeHr = moment(`${nextDay} 01:00`, 'YYYY-MM-DD HH:mm').format('HH');
                            vm.specialEventFormObj.startTime.timeMin = moment(`${nextDay} 01:00`, 'YYYY-MM-DD HH:mm').format('mm')
                            vm.specialEventFormObj.startTime.value = moment(`${nextDay} 01:00`, 'YYYY-MM-DD HH:mm').format('HH:mm');

                            vm.specialEventFormObj.endTime.timeHr = moment(`${nextDay} 01:00`, 'YYYY-MM-DD HH:mm').format('HH');
                            vm.specialEventFormObj.endTime.timeMin = moment(`${nextDay} 01:00`, 'YYYY-MM-DD HH:mm').format('mm');   
                            vm.specialEventFormObj.endTime.value = moment(`${nextDay} 01:00`, 'YYYY-MM-DD HH:mm').format('HH:mm');
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endTime.isRangeValid).toBeFalsy();
                        });

                    });

                    describe('when end time is before start time', function () {

                        it('expect to set endTime\'s isRangeValid property to false', function () {
                            const nextDay = (moment().add(1, 'day')).format('YYYY-MM-DD');
                            vm.specialEventFormObj.startTime.timeHr = moment(`${nextDay} 20:00`, 'YYYY-MM-DD HH:mm').format('HH');
                            vm.specialEventFormObj.startTime.timeMin = moment(`${nextDay} 20:00`, 'YYYY-MM-DD HH:mm').format('mm')
                            vm.specialEventFormObj.startTime.value = moment(`${nextDay} 20:00`, 'YYYY-MM-DD HH:mm').format('HH:mm');

                            vm.specialEventFormObj.endTime.timeHr = moment(`${nextDay} 00:30`, 'YYYY-MM-DD HH:mm').format('HH');
                            vm.specialEventFormObj.endTime.timeMin = moment(`${nextDay} 00:30`, 'YYYY-MM-DD HH:mm').format('mm');   
                            vm.specialEventFormObj.endTime.value = moment(`${nextDay} 00:30`, 'YYYY-MM-DD HH:mm').format('HH:mm');
                            
                            vm.submitForm();
                            expect(vm.specialEventFormObj.endTime.isRangeValid).toBeFalsy();
                        });

                        it('expect to set form\'s hasErrors property to true', function () {
                            vm.specialEventFormObj.eventName.value = 'YOG2017';
                            vm.specialEventFormObj.eventType.value = 'Sports';
                            vm.specialEventFormObj.geometry.value = [
                                [103.9911460874282, 1.383284636194469],
                                [103.99698257424461, 1.380195629875457],
                                [103.9911460874282, 1.383284636194469]
                            ];
                            
                            const nextDay = (moment().add(1, 'day')).format('YYYY-MM-DD');
                            vm.specialEventFormObj.startTime.timeHr = moment(`${nextDay} 11:00`, 'YYYY-MM-DD HH:mm').format('HH');
                            vm.specialEventFormObj.startTime.timeMin = moment(`${nextDay} 11:00`, 'YYYY-MM-DD HH:mm').format('mm')
                            vm.specialEventFormObj.startTime.value = moment(`${nextDay} 11:00`, 'YYYY-MM-DD HH:mm').format('HH:mm');

                            vm.specialEventFormObj.endTime.timeHr = moment(`${nextDay} 08:30`, 'YYYY-MM-DD HH:mm').format('HH');
                            vm.specialEventFormObj.endTime.timeMin = moment(`${nextDay} 08:30`, 'YYYY-MM-DD HH:mm').format('mm');   
                            vm.specialEventFormObj.endTime.value = moment(`${nextDay} 08:30`, 'YYYY-MM-DD HH:mm').format('HH:mm');
                            vm.submitForm();
                            
                            expect(vm.specialEventFormObj.endTime.isRangeValid).toBeFalsy();
                            expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();
                        });

                    });

                });

                describe('when start time form field is empty', function () {

                    it('expect to skip time range validation', function () {
                        vm.specialEventFormObj.endTime.value = '11:00';

                        vm.specialEventFormObj.startTime.value = null;
                        vm.submitForm();
                        expect(cmnSvc.validateTimeRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startTime.value = undefined;
                        vm.submitForm();
                        expect(cmnSvc.validateTimeRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startTime.value = '';
                        vm.submitForm();
                        expect(cmnSvc.validateTimeRange).not.toHaveBeenCalled();
                    });

                });

                describe('when end time form field is empty', function () {

                    it('expect to skip time range validation', function () {
                        vm.specialEventFormObj.startTime.value = '23:00';

                        vm.specialEventFormObj.endTime.value = null;
                        vm.submitForm();
                        expect(cmnSvc.validateTimeRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.endTime.value = undefined;
                        vm.submitForm();
                        expect(cmnSvc.validateTimeRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.endTime.value = '';
                        vm.submitForm();
                        expect(cmnSvc.validateTimeRange).not.toHaveBeenCalled();
                    });

                });

                describe('when start and end time form fields are empty', function () {

                    it('expect to skip time range validation', function () {
                        vm.specialEventFormObj.startTime.value = null;
                        vm.specialEventFormObj.endTime.value = null;
                        vm.submitForm();
                        expect(cmnSvc.validateTimeRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startTime.value = undefined;
                        vm.specialEventFormObj.endTime.value = undefined;
                        vm.submitForm();
                        expect(cmnSvc.validateTimeRange).not.toHaveBeenCalled();

                        vm.specialEventFormObj.startTime.value = '';
                        vm.specialEventFormObj.endTime.value = '';
                        vm.submitForm();
                        expect(cmnSvc.validateTimeRange).not.toHaveBeenCalled();
                    })

                });

            });

            describe('required attributes validations', function () {

                it('expect to validate presence of event name', function () {
                    vm.specialEventFormObj.eventName.value = 'YOG2017';
                    vm.submitForm();
                    expect(cmnSvc.isObjPresent).toHaveBeenCalledWith(vm.specialEventFormObj.eventName.value);
                });

                it('expect to validate presence of event type', function () {
                    vm.specialEventFormObj.eventType.value = 'Sports';
                    vm.submitForm();
                    expect(cmnSvc.isObjPresent).toHaveBeenCalledWith(vm.specialEventFormObj.eventType.value);
                });

                it('expect to validate presence of geometry', function () {
                    vm.specialEventFormObj.geometry.value = [
                        [103.9911460874282, 1.383284636194469],
                        [103.99698257424461, 1.380195629875457],
                        [103.9911460874282, 1.383284636194469]
                    ];
                    vm.submitForm();
                    expect(cmnSvc.isObjPresent).toHaveBeenCalledWith(vm.specialEventFormObj.eventType.value);
                });

                describe('when event name form field is empty', function () {

                    it('expect to set form\'s hasErrors property to true', function () {
                        vm.specialEventFormObj.eventType.value = 'Sports';
                        vm.specialEventFormObj.geometry.value = [
                            [103.9911460874282, 1.383284636194469],
                            [103.99698257424461, 1.380195629875457],
                            [103.9911460874282, 1.383284636194469]
                        ];

                        vm.specialEventFormObj.eventName.value = null;
                        vm.submitForm();
                        expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();

                        vm.specialEventFormObj.eventName.value = undefined;
                        vm.submitForm();
                        expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();

                        vm.specialEventFormObj.eventName.value = '';
                        vm.submitForm();
                        expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();
                    });

                });

                describe('when event type form field is empty', function () {

                    it('expect to set form\'s hasErrors property to true', function () {
                        vm.specialEventFormObj.eventName.value = 'YOG2017';
                        vm.specialEventFormObj.geometry.value = [
                            [103.9911460874282, 1.383284636194469],
                            [103.99698257424461, 1.380195629875457],
                            [103.9911460874282, 1.383284636194469]
                        ];

                        vm.specialEventFormObj.eventType.value = null;
                        vm.submitForm();
                        expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();

                        vm.specialEventFormObj.eventType.value = undefined;
                        vm.submitForm();
                        expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();

                        vm.specialEventFormObj.eventType.value = '';
                        vm.submitForm();
                        expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();
                    });

                });

                describe('when geometry value is empty', function () {

                    it('expect to set form\'s hasErrors property to true', function () {
                        vm.specialEventFormObj.eventName.value = 'YOG2017';
                        vm.specialEventFormObj.eventType.value = 'YOG2017';

                        vm.specialEventFormObj.geometry.value = null;
                        vm.submitForm();
                        expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();

                        vm.specialEventFormObj.geometry.value = undefined;
                        vm.submitForm();
                        expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();

                        vm.specialEventFormObj.geometry.value = [];
                        vm.submitForm();
                        expect(vm.specialEventFormObj.misc.hasErrors).toBeTruthy();
                    });

                });

            });

        });

        describe('when form validation detects errors', function () {

            beforeEach(function () {
                vm.specialEventFormObj.misc.hasErrors = true;
            })

            describe('when form submission triggers special event creation', function () {

                it('expect to not call the createSpecialEventSvc function', function () {
                    vm.submitForm();
                    expect(svc.createSpecialEventSvc).not.toHaveBeenCalled();
                })

            });

            describe('when form submission triggers special event update', function () {

                it('expect to not call the updateSpecialEventSvc function', function () {
                    vm.specialEventFormObj.misc.isEdit = true;
                    vm.submitForm();
                    expect(svc.updateSpecialEventSvc).not.toHaveBeenCalled();
                })

            });

        });

        describe('when form validation detects no errors', function () {

            beforeEach(function () {
                const startDate = (moment().add(1, 'day')).format('YYYY-MM-DD');
                const endDate = (moment().add(5, 'day')).format('YYYY-MM-DD');
                vm.specialEventFormObj.eventName.value = 'YOG2017';
                vm.specialEventFormObj.eventType.value = 'Sports';
                vm.specialEventFormObj.address.value = '25 Kallang Avenue';
                vm.specialEventFormObj.geometry.value = [
                    [103.991146, 1.383284],
                    [103.996982, 1.380195],
                    [103.991146, 1.383284]
                ];
                vm.specialEventFormObj.startDate.value = startDate;
                vm.specialEventFormObj.endDate.value = endDate;
                vm.specialEventFormObj.startTime.timeHr = moment(`${startDate} 10:00`, 'YYYY-MM-DD HH:mm').format('HH');
                vm.specialEventFormObj.startTime.timeMin = moment(`${startDate} 10:00`, 'YYYY-MM-DD HH:mm').format('mm');
                vm.specialEventFormObj.startTime.value = moment(`${startDate} 10:00`, 'YYYY-MM-DD HH:mm').format('HH:mm');

                vm.specialEventFormObj.endTime.timeHr = moment(`${endDate} 18:00`, 'YYYY-MM-DD HH:mm').format('HH');
                vm.specialEventFormObj.endTime.timeMin = moment(`${endDate} 18:00`, 'YYYY-MM-DD HH:mm').format('mm');
                vm.specialEventFormObj.endTime.value = moment(`${endDate} 18:00`, 'YYYY-MM-DD HH:mm').format('HH:mm');
                vm.specialEventFormObj.remarks.value = 'Heavy traffic expected';
            });

            it('expect to trigger loading icon', function () {
                cmnSvc.loadingMode.calls.reset();
                vm.submitForm();
                expect(cmnSvc.loadingMode).toHaveBeenCalledWith(true);
            });

            describe('when form submission triggers special event creation', function () {

                beforeEach(function () {
                    vm.specialEventFormObj.misc.dataId = 'abcd-1023-pqrs-9874';
                });

                it('expect to call createSpecialEventSvc', function () {
                    var geometry = 'POLYGON((103.991146 1.383284,103.996982 1.380195,103.991146 1.383284))';
                    var expectedCreateSpecialEventSvcDataObj = {
                        name: vm.specialEventFormObj.eventName.value,
                        event_type: vm.specialEventFormObj.eventType.value,
                        address: vm.specialEventFormObj.address.value,
                        geometry: geometry,
                        active_date_start: vm.specialEventFormObj.startDate.value,
                        active_date_end: vm.specialEventFormObj.endDate.value,
                        active_time_start: vm.specialEventFormObj.startTime.value,
                        active_time_end: vm.specialEventFormObj.endTime.value,
                        active_days: '',
                        remark: vm.specialEventFormObj.remarks.value
                    }
                    vm.submitForm();
                    expect(svc.createSpecialEventSvc).toHaveBeenCalledWith(expectedCreateSpecialEventSvcDataObj);
                });

                describe('when special event creation service succeeds', function () {

                    beforeEach(function () {
                        createSpecialEventSvcResp = {
                            id: 10000
                        };
                    });

                    it('expect to close loading icon', function (done) {
                        cmnSvc.loadingMode.calls.reset();
                        vm.submitForm();
                        scope.$digest();
                        expect(cmnSvc.loadingMode).toHaveBeenCalledWith(false);
                        done();
                    });

                    it('expect to display success message popup', function (done) {
                        cmnSvc.openModal.calls.reset();

                        var dataObj = {
                            msgList: ['Congratulations!', 'Special Event ' + createSpecialEventSvcResp.id + ' created successfully']
                        }

                        vm.submitForm();
                        scope.$digest();
                        expect(cmnSvc.openModal).toHaveBeenCalledWith('success', undefined, dataObj);
                        done();
                    });

                    it('expect to trigger navigation to special events list view', function (done) {
                        rootSvc.goToPage.calls.reset();
                        vm.submitForm();
                        scope.$digest();
                        expect(rootSvc.goToPage).toHaveBeenCalledWith('root.special_event', undefined, vm.specialEventFormObj.misc.dataId, undefined, false);
                        done();
                    });

                });

                describe('when special event creation service fails', function () {

                    beforeEach(function () {
                        isApiFailure = true;
                        errorRespObj = {
                            "status": "INVALID_REQUEST",
                            "message": "Validation error occurred",
                            "data": [
                                "Special event type can't be blank."
                            ]
                        };
                    });

                    afterEach(function () {
                        isApiFailure = false;
                    });

                    it('expect to close loading icon', function (done) {
                        cmnSvc.loadingMode.calls.reset();
                        vm.submitForm();
                        scope.$digest();
                        expect(cmnSvc.loadingMode).toHaveBeenCalledWith(false);
                        done();
                    });

                    it('expect to display error message popup', function (done) {
                        cmnSvc.openModal.calls.reset();

                        var dataObj = {
                            msgList: [JSON.stringify(errorRespObj)],
                            okBtn: jasmine.any(Function)
                        }
                        vm.submitForm();
                        scope.$digest();
                        expect(cmnSvc.processErrorAndShowModal).toHaveBeenCalledWith(jasmine.any(Object));
                        done();
                    });

                });

            });

            describe('when form submission triggers special event update', function () {

                beforeEach(function () {
                    vm.specialEventFormObj.misc.isEdit = true;
                    vm.specialEventFormObj.misc.dataId = 10000;
                });

                it('expect to call updateSpecialEventSvc', function () {
                    var geometry = 'POLYGON((103.991146 1.383284,103.996982 1.380195,103.991146 1.383284))';
                    var expectedUpdateSpecialEventSvcDataObj = {
                        name: vm.specialEventFormObj.eventName.value,
                        event_type: vm.specialEventFormObj.eventType.value,
                        address: vm.specialEventFormObj.address.value,
                        geometry: geometry,
                        active_date_start: vm.specialEventFormObj.startDate.value,
                        active_date_end: vm.specialEventFormObj.endDate.value,
                        active_time_start: vm.specialEventFormObj.startTime.value,
                        active_time_end: vm.specialEventFormObj.endTime.value,
                        active_days: '',
                        remark: vm.specialEventFormObj.remarks.value
                    }
                    vm.submitForm();
                    expect(svc.updateSpecialEventSvc).toHaveBeenCalledWith(expectedUpdateSpecialEventSvcDataObj, vm.specialEventFormObj.misc.dataId);
                });

                describe('when geometry value has not been updated', function () {

                    it('expect to call updateSpecialEventSvc', function () {
                        vm.specialEventFormObj.geometry.value = 'POLYGON((103.991146 1.383284,103.996982 1.380195,103.991146 1.383284))';

                        var expectedUpdateSpecialEventSvcDataObj = {
                            name: vm.specialEventFormObj.eventName.value,
                            event_type: vm.specialEventFormObj.eventType.value,
                            address: vm.specialEventFormObj.address.value,
                            geometry: vm.specialEventFormObj.geometry.value,
                            active_date_start: vm.specialEventFormObj.startDate.value,
                            active_date_end: vm.specialEventFormObj.endDate.value,
                            active_time_start: vm.specialEventFormObj.startTime.value,
                            active_time_end: vm.specialEventFormObj.endTime.value,
                            active_days: '',
                            remark: vm.specialEventFormObj.remarks.value
                        }
                        vm.submitForm();
                        expect(svc.updateSpecialEventSvc).toHaveBeenCalledWith(expectedUpdateSpecialEventSvcDataObj, vm.specialEventFormObj.misc.dataId);
                    });

                });

                describe('when geometry value has been updated', function () {

                    it('expect to call updateSpecialEventSvc', function () {
                        var geometry = 'POLYGON((103.991146 1.383284,103.996982 1.380195,103.991146 1.383284))';
                        var expectedUpdateSpecialEventSvcDataObj = {
                            name: vm.specialEventFormObj.eventName.value,
                            event_type: vm.specialEventFormObj.eventType.value,
                            address: vm.specialEventFormObj.address.value,
                            geometry: geometry,
                            active_date_start: vm.specialEventFormObj.startDate.value,
                            active_date_end: vm.specialEventFormObj.endDate.value,
                            active_time_start: vm.specialEventFormObj.startTime.value,
                            active_time_end: vm.specialEventFormObj.endTime.value,
                            active_days: '',
                            remark: vm.specialEventFormObj.remarks.value
                        }
                        vm.submitForm();
                        expect(svc.updateSpecialEventSvc).toHaveBeenCalledWith(expectedUpdateSpecialEventSvcDataObj, vm.specialEventFormObj.misc.dataId);
                    });

                });

                describe('when special event update service succeeds', function () {

                    beforeEach(function () {
                        updateSpecialEventSvcResp = {
                            id: vm.specialEventFormObj.misc.dataId
                        };
                    });

                    it('expect to remove special event from service object', function (done) {
                        expect(svc.specialEvents[vm.specialEventFormObj.misc.dataId]).toBeUndefined();
                        done();
                    });

                    it('expect to close loading icon', function (done) {
                        cmnSvc.loadingMode.calls.reset();
                        vm.submitForm();
                        scope.$digest();
                        expect(cmnSvc.loadingMode).toHaveBeenCalledWith(false);
                        done();
                    });

                    it('expect to display success message popup', function (done) {
                        cmnSvc.openModal.calls.reset();

                        var dataObj = {
                            msgList: ['Congratulations!', 'Special Event ' + updateSpecialEventSvcResp.id + ' updated successfully']
                        }

                        vm.submitForm();
                        scope.$digest();
                        expect(cmnSvc.openModal).toHaveBeenCalledWith('success', undefined, dataObj);
                        done();
                    });

                    it('expect to trigger navigation to special events list view', function (done) {
                        rootSvc.goToPage.calls.reset();
                        vm.submitForm();
                        scope.$digest();
                        expect(rootSvc.goToPage).toHaveBeenCalledWith('root.special_event', undefined, vm.specialEventFormObj.misc.dataId, undefined, false);
                        done();
                    });

                });

                describe('when special event update service fails', function () {

                    beforeEach(function () {
                        isApiFailure = true;
                        errorRespObj = {
                            "status": "INVALID_REQUEST",
                            "message": "Validation error occurred",
                            "data": [
                                "Special event type can't be blank."
                            ]
                        };
                    });

                    afterEach(function () {
                        isApiFailure = false;
                    });

                    it('expect to close loading icon', function (done) {
                        cmnSvc.loadingMode.calls.reset();
                        vm.submitForm();
                        scope.$digest();
                        expect(cmnSvc.loadingMode).toHaveBeenCalledWith(false);
                        done();
                    });

                    it('expect to display error message popup', function (done) {
                        cmnSvc.openModal.calls.reset();

                        var dataObj = {
                            msgList: [JSON.stringify(errorRespObj)],
                            okBtn: jasmine.any(Function)
                        }
                        vm.submitForm();
                        scope.$digest();
                        expect(cmnSvc.processErrorAndShowModal).toHaveBeenCalledWith(jasmine.any(Object));
                        done();
                    });

                });

            });

        });

    });

    describe('controller initialization', function () {

        describe('special event creation form', function () {

            it('expect isEdit to be false', function () {
                expect(vm.specialEventFormObj.misc.isEdit).toBeFalsy();
            });

            it('expect to set header', function () {
                expect(vm.specialEventFormObj.misc.header).toEqual('SPECIAL_EVENTS.NEW_SPECIAL_EVENT');
            });

            it('expect to set form button label', function () {
                expect(vm.specialEventFormObj.misc.submitFormBtnLbl).toEqual('SPECIAL_EVENTS.CREATE_SPECIAL_EVENT_LABEL');
            });

        });

        describe('special event update form', function () {

            beforeEach(function (done) {
                svc.specialEvents = {};
                getSpecialEventByIdSvcResp = {
                    id: 10000,
                    name: "YOG2017",
                    eventType: "Sports",
                    address: "25 Kallang Avenue",
                    geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                    startDate: (moment().add(5, 'day')).format('YYYY-MM-DD'),
                    endDate: (moment().add(10, 'day')).format('YYYY-MM-DD'),
                    startTime: "10:00",
                    endTime: "15:00",
                    remarks: "Heavy traffic expected"
                }
                var _$stateParams_ = {
                    dataId: 10000,
                    isEdit: true
                };
                vm = $controller('specialEventCreateController', {
                    $scope: scope,
                    $stateParams: _$stateParams_
                });
                scope.$digest();
                done();
            });

            it('expect isEdit to be true', function () {
                expect(vm.specialEventFormObj.misc.isEdit).toBeTruthy();
            });

            it('expect to set header', function () {
                expect(vm.specialEventFormObj.misc.header).toEqual('SPECIAL_EVENTS.EDIT_SPECIAL_EVENT');
            });

            it('expect to set form button label', function () {
                expect(vm.specialEventFormObj.misc.submitFormBtnLbl).toEqual('COMMON.ACTIONS.UPDATE');
            });

            it('expect to set form object\'s dataId', function () {
                expect(vm.specialEventFormObj.misc.dataId).toEqual(10000);
            });

            describe('when special event object is not present in svc.specialEvents', function () {

                it('expect to trigger loading icon', function () {
                    expect(cmnSvc.loadingMode).toHaveBeenCalledWith(true);
                });

                it('expect to call getSpecialEventByIdSvc', function () {
                    expect(svc.getSpecialEventByIdSvc).toHaveBeenCalledWith(10000);
                });

                describe('when getSpecialEventByIdSvc service succeeds', function () {

                    it('expect to close loading icon', function (done) {
                        expect(cmnSvc.loadingMode).toHaveBeenCalledWith(false);
                        done();
                    });

                    it('expect to populate specialEventDetail object', function (done) {
                        expect(vm.specialEventDetail).toEqual(svc.specialEvents[10000]);
                        done();
                    });

                    it('expect to set the isEdit property of the specialEvent in the service object to true', function (done) {
                        expect(svc.specialEvents[10000].isEdit).toBeTruthy();
                        done();
                    });

                    it('expect to populate specialEventFormObj values', function (done) {
                        expect(vm.specialEventFormObj.eventName.value).toEqual(getSpecialEventByIdSvcResp.name);
                        expect(vm.specialEventFormObj.eventType.value).toEqual(getSpecialEventByIdSvcResp.eventType);
                        expect(vm.specialEventFormObj.address.value).toEqual(getSpecialEventByIdSvcResp.address);
                        expect(vm.specialEventFormObj.geometry.value).toEqual(getSpecialEventByIdSvcResp.geometry);
                        expect(vm.specialEventFormObj.startDate.value).toEqual(getSpecialEventByIdSvcResp.startDate);
                        expect(vm.specialEventFormObj.endDate.value).toEqual(getSpecialEventByIdSvcResp.endDate);
                        expect(vm.specialEventFormObj.startTime.value).toEqual(getSpecialEventByIdSvcResp.startTime);
                        expect(vm.specialEventFormObj.endTime.value).toEqual(getSpecialEventByIdSvcResp.endTime);
                        expect(vm.specialEventFormObj.remarks.value).toEqual(getSpecialEventByIdSvcResp.remarks);
                        done();
                    });

                });

                describe('when getSpecialEventByIdSvc fails', function () {

                    beforeEach(function (done) {
                        cmnSvc.loadingMode.calls.reset();
                        cmnSvc.openModal.calls.reset();
                        svc.specialEvents = {};

                        isApiFailure = true;
                        errorRespObj = {
                            'status': 'INVALID_REQUEST',
                            'message': 'Validation error occurred',
                            'data': [
                                'Special event type can\'t be blank.'
                            ]
                        };

                        var _$stateParams_ = {
                            dataId: 10000,
                            isEdit: true
                        };
                        vm = $controller('specialEventCreateController', {
                            $scope: scope,
                            $stateParams: _$stateParams_
                        });
                        scope.$digest();
                        done();
                    });

                    afterEach(function (done) {
                        isApiFailure = false;
                        done();
                    });

                    it('expect to close loading icon', function (done) {
                        expect(cmnSvc.loadingMode).toHaveBeenCalledWith(false);
                        done();
                    });

                    it('expect to display error message popup and navigate to special events list view on dismissal', function (done) {
                        var dataObj = {
                            msgList: [JSON.parse(JSON.stringify(errorRespObj.message))],
                            okBtn: jasmine.any(Function)
                        }
                        expect(cmnSvc.openModal).toHaveBeenCalledWith('error', undefined, dataObj);
                        done();
                    });
                });

            });

            describe('when special event object is present in svc.specialEvents', function () {

                beforeEach(function (done) {
                    svc.getSpecialEventByIdSvc.calls.reset();
                    svc.specialEvents = {
                        10000: {
                            id: 10000,
                            name: "YOG2017",
                            eventType: "Sports",
                            address: "25 Kallang Avenue",
                            geometry: "POLYGON((103.9911460874282 1.383284636194469,103.99698257424461 1.380195629875457,103.99354934670555 1.3712718113349875,104.0017890927993 1.3654369889022704,103.98462295444915 1.3235631454404797,103.97981643589446 1.3304277589930558,103.98393630894134 1.34106787221561,103.97397994907806 1.3458730694984498,103.9911460874282 1.383284636194469))",
                            startDate: (moment().add(5, 'day')).format('YYYY-MM-DD'),
                            endDate: (moment().add(10, 'day')).format('YYYY-MM-DD'),
                            startTime: "10:00",
                            endTime: "15:00",
                            remarks: "Heavy traffic expected"
                        }
                    };

                    var _$stateParams_ = {
                        dataId: 10000,
                        isEdit: true
                    };
                    vm = $controller('specialEventCreateController', {
                        $scope: scope,
                        $stateParams: _$stateParams_
                    });
                    scope.$digest();
                    done();
                });

                it('expect to not call getSpecialEventByIdSvc', function (done) {
                    expect(svc.getSpecialEventByIdSvc).not.toHaveBeenCalled();
                    done();
                });

                it('expect to populate specialEventDetail object', function (done) {
                    expect(vm.specialEventDetail).toEqual(svc.specialEvents[10000]);
                    done();
                });

                it('expect to set the isEdit property of the specialEvent in the service object to true', function (done) {
                    expect(svc.specialEvents[10000].isEdit).toBeTruthy();
                    done();
                });

                it('expect to populate specialEventFormObj values', function (done) {
                    expect(vm.specialEventFormObj.eventName.value).toEqual(svc.specialEvents[10000].name);
                    expect(vm.specialEventFormObj.eventType.value).toEqual(svc.specialEvents[10000].eventType);
                    expect(vm.specialEventFormObj.address.value).toEqual(svc.specialEvents[10000].address);
                    expect(vm.specialEventFormObj.geometry.value).toEqual(svc.specialEvents[10000].geometry);
                    expect(vm.specialEventFormObj.startDate.value).toEqual(svc.specialEvents[10000].startDate);
                    expect(vm.specialEventFormObj.endDate.value).toEqual(svc.specialEvents[10000].endDate);
                    expect(vm.specialEventFormObj.startTime.value).toEqual(svc.specialEvents[10000].startTime);
                    expect(vm.specialEventFormObj.endTime.value).toEqual(svc.specialEvents[10000].endTime);
                    expect(vm.specialEventFormObj.remarks.value).toEqual(svc.specialEvents[10000].remarks);
                    done();
                });

            });

        });

    });

});
