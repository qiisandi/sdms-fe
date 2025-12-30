'use strict';

describe('assetService', function() {

    /* ======================================== App module definition  ==================================================== */
    beforeEach(module('app'));

    /* ======================================== Injection var definition  ==================================================== */
    var service, sessionSvc, cmnSvc, httpSvc, $q, $rootScope;
    
    /* ======================================== Global var definition  ==================================================== */
    var responseObj, mevsList = [], fieldOperatorsList = [], ehtsList = [], pairsList = [];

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
                    if(obj == null || obj == undefined)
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
                    
                    if(apiObjKey == 'get_mevs') {
                        responseObj.data = mevsList;
                        return $q.when(responseObj);
                    }
                    else if(apiObjKey == 'get_field_operators') {
                        responseObj.data = fieldOperatorsList;
                        return $q.when(responseObj);
                    }
                    else if(apiObjKey == 'get_ehts') {
                        responseObj.data = ehtsList;
                        return $q.when(responseObj);
                    }
                    else if(apiObjKey == 'get_pairs') {
                        responseObj.data = pairsList;
                        return $q.when(responseObj);
                    }
                    else {
                        return $q.reject('Error');
                    }
                });

                return {
                    http: http
                };
            })
        });
        
        module('asset');
    });

    /* ======================================== Dependency injections & spies setup  ==================================================== */
    beforeEach(inject(function(_assetService_, _sessionService_, _commonService_, _httpRequestService_, _$q_, _$rootScope_) {
        service = _assetService_;
        sessionSvc = _sessionService_;
        cmnSvc = _commonService_;
        httpSvc = _httpRequestService_;
        $q = _$q_;
        $rootScope = _$rootScope_;
    }));

    /* ======================================== Specs  ==================================================== */
    describe('getMevsSvc', function() {

        it('expect to be defined', function() {
            expect(service.getMevsSvc).toBeDefined();
        });

        it('expect to call http with get_mevs', function() {
            var actualResponse;
            service.getMevsSvc().then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(httpSvc.http).toHaveBeenCalledWith('get_mevs', undefined, undefined, true);
        });

        it('expect to return list of mevs', function() {
            mevsList = [
                {
                    id: 1,
                    status: 1,
                    mev_name: "MEV1001",
                    image_url: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                    paired_fos: [
                        {
                            id: 1,
                            name: "FO1"
                        },
                        {
                            id: 2,
                            name: "FO2"
                        }
                    ],
                    eht: {
                        id: 1,
                        name: 'EHT1001'
                    },
                    mileage: 21,
                    plate_number: "SGX1001E",
                    company: {
                        id: 1,
                        name: "Quantum Inventions"
                    },
                    location: {
                        id: 2,
                        name: "25 Kallang Avenue"
                    },
                    zone: {
                        id: 1,
                        name: 'Kallang'
                    }
                },
                {
                    id: 2,
                    status: 1,
                    mev_name: "MEV1002",
                    image_url: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                    paired_fos: [
                        {
                            id: 1,
                            name: "FO1"
                        },
                        {
                            id: 2,
                            name: "FO2"
                        }
                    ],
                    eht: {
                        id: 1,
                        name: 'EHT1002'
                    },
                    mileage: 21,
                    plate_number: "SGX1002E",
                    company: {
                        id: 1,
                        name: "Quantum Inventions"
                    },
                    location: {
                        id: 2,
                        name: "25 Kallang Avenue"
                    },
                    zone: {
                        id: 1,
                        name: 'Kallang'
                    }
                },
                {
                    id: 3,
                    status: 0,
                    mev_name: "MEV1003",
                    image_url: null,
                    paired_fos: [],
                    eht: null,
                    mileage: 21,
                    plate_number: "SGX1003E",
                    company: {
                        id: 1,
                        name: "Quantum Inventions"
                    },
                    location: {
                        id: 2,
                        name: "25 Kallang Avenue"
                    },
                    zone: {
                        id: 1,
                        name: 'Kallang'
                    }
                }
            ];                    
            var actualResponse;
            var expectedResponse = [
                {
                    id: 1,
                    name: "MEV1001",
                    plateNumber: "SGX1001E",
                    imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                    status: 1,
                    statusLbl: 'ASSETS.MISC.OK_STATUS',
                    baseLocation: {
                        id: 2,
                        name: "25 Kallang Avenue"
                    },
                    fieldOperators: [
                        {
                            id: 1,
                            name: "FO1"
                        },
                        {
                            id: 2,
                            name: "FO2"
                        }
                    ],
                    eht: {
                        id: 1,
                        name: 'EHT1001'
                    },
                    zone: {
                        id: 1,
                        name: 'Kallang'
                    },
                    mileage: 0.021,
                    index: 0
                },
                {
                    id: 2,
                    name: "MEV1002",
                    plateNumber: "SGX1002E",
                    imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/009/original/item_image20161123-25226-x26hb0?1479896077",
                    status: 1,
                    statusLbl: 'ASSETS.MISC.OK_STATUS',
                    baseLocation: {
                        id: 2,
                        name: "25 Kallang Avenue"
                    },
                    fieldOperators: [
                        {
                            id: 1,
                            name: "FO1"
                        },
                        {
                            id: 2,
                            name: "FO2"
                        }
                    ],
                    eht: {
                        id: 1,
                        name: 'EHT1002'
                    },
                    zone: {
                        id: 1,
                        name: 'Kallang'
                    },
                    mileage: 0.021,
                    index: 1
                },
                {
                    id: 3,
                    name: "MEV1003",
                    plateNumber: "SGX1003E",
                    imageUrl: null,
                    status: 0,
                    statusLbl: 'ASSETS.MISC.UNAVAILABLE_STATUS',
                    baseLocation: {
                        id: 2,
                        name: "25 Kallang Avenue"
                    },
                    fieldOperators: [],
                    eht: {},
                    zone: {
                        id: 1,
                        name: 'Kallang'
                    },
                    mileage: 0.021,
                    index: 2
                }
            ];
            
            service.getMevsSvc().then(function(data) {
                actualResponse = data;              
            });
            $rootScope.$digest();
            expect(actualResponse).toEqual(expectedResponse);
        });

    });

    describe('getFieldOperatorsSvc', function() {

        it('expect to be defined', function() {
            expect(service.getFieldOperatorsSvc).toBeDefined();
        });

        it('expect to call http with get_field_operators', function() {
            var actualResponse;
            service.getFieldOperatorsSvc().then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(httpSvc.http).toHaveBeenCalledWith('get_field_operators', undefined, undefined, true);
        });

        it('expect to return list of field operators', function() {
            fieldOperatorsList = [
               {
                    id: 1,
                    status: true,
                    name: "FO 1",
                    phone_number: "65-98765432",
                    image_url: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                    company: {
                        id: 1,
                        name: "Quantum Inventions"
                    },
                    paired_mevs: [
                        {
                            id: 1,
                            name: "MEV1001"
                        }
                    ]
                },
                {
                    id: 2,
                    status: false,
                    name: "FO 2",
                    phone_number: "65-98761234",
                    image_url: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                    company: {
                        id: 1,
                        name: "Quantum Inventions"
                    },
                    paired_mevs: [
                        {
                            id: 2,
                            name: "MEV1002"
                        }
                    ]
                },
                {
                    id: 3,
                    status: null,
                    name: "FO 3",
                    phone_number: null,
                    image_url: null,
                    company: {
                        id: 1,
                        name: "Quantum Inventions"
                    },
                    paired_mevs: []
                }
            ];                    
            var actualResponse;
            var expectedResponse = [
                {
                    id: 1,
                    name: "FO 1",
                    status: true,
                    statusLbl: 'ASSETS.MISC.ONLINE_STATUS',
                    phoneNumber: "65-98765432",
                    imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                    mevs: [
                        {
                            id: 1,
                            name: "MEV1001"
                        }
                    ],
                    index: 0
                },
                {
                    id: 2,
                    name: "FO 2",
                    status: false,
                    statusLbl: 'ASSETS.MISC.OFFLINE_STATUS',
                    phoneNumber: "65-98761234",
                    imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                    mevs: [
                        {
                            id: 2,
                            name: "MEV1002"
                        }
                    ],
                    index: 1
                },
                {
                    id: 3,
                    name: "FO 3",
                    status: null,
                    statusLbl: 'ASSETS.MISC.OFFLINE_STATUS',
                    phoneNumber: null,
                    imageUrl: null,
                    mevs: [],
                    index: 2
                }
            ];
            
            service.getFieldOperatorsSvc().then(function(data) {
                actualResponse = data;              
            });
            $rootScope.$digest();
            expect(actualResponse).toEqual(expectedResponse);
        });

    });

    describe('getEhtsSvc', function() {

        it('expect to be defined', function() {
            expect(service.getEhtsSvc).toBeDefined();
        });

        it('expect to call http with get_ehts', function() {
            var actualResponse;
            service.getEhtsSvc().then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(httpSvc.http).toHaveBeenCalledWith('get_ehts', undefined, undefined, true);
        });

        it('expect to return list of ehts', function() {
            ehtsList = [
                {
                    id: 1,
                    name: "EHT1001",
                    image_url: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                    status: true,
                    location: {
                        id: 1,
                        name: '25 Kallang Avenue'
                    },
                    company: {
                        id: 1,
                        name: "Quantum Inventions"
                    },
                    mevs: {
                        id: 1,
                        name: "MEV1001"
                    }
                },
                {
                    id: 2,
                    name: "EHT1002",
                    image_url: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                    status: false,
                    location: {
                        id: 1,
                        name: '25 Kallang Avenue'
                    },
                    company: {
                        id: 1,
                        name: "Quantum Inventions"
                    },
                    mevs: {
                        id: 2,
                        name: "MEV1002"
                    }
                },
                {
                    id: 3,
                    name: "EHT1003",
                    image_url: null,
                    status: null,
                    location: {
                        id: 1,
                        name: '25 Kallang Avenue'
                    },
                    company: {
                        id: 1,
                        name: "Quantum Inventions"
                    },
                    mevs: null
                }
            ];                    
            var actualResponse;
            var expectedResponse = [
                {
                    id: 1,
                    name: "EHT1001",
                    imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                    status: true,
                    statusLbl:'ASSETS.MISC.OK_STATUS',
                    baseLocation: {
                        id: 1,
                        name: '25 Kallang Avenue'
                    },
                    mev: {
                        id: 1,
                        name: "MEV1001"
                    },
                    index: 0
                },
                {
                    id: 2,
                    name: "EHT1002",
                    imageUrl: "http://v2.tracksynq.com.s3-ap-southeast-1.amazonaws.com/pictures/avatars/000/000/002/original/item_image20161111-17813-b1vcgh?1478848899",
                    status: false,
                    statusLbl:'ASSETS.MISC.UNAVAILABLE_STATUS',
                    baseLocation: {
                        id: 1,
                        name: '25 Kallang Avenue'
                    },
                    mev: {
                        id: 2,
                        name: "MEV1002"
                    },
                    index: 1
                },
                {
                    id: 3,
                    name: "EHT1003",
                    imageUrl: null,
                    status: null,
                    statusLbl:'ASSETS.MISC.UNAVAILABLE_STATUS',
                    baseLocation: {
                        id: 1,
                        name: '25 Kallang Avenue'
                    },
                    mev: {},
                    index: 2
                }
            ];
            
            service.getEhtsSvc().then(function(data) {
                actualResponse = data;              
            });
            $rootScope.$digest();
            expect(actualResponse).toEqual(expectedResponse);
        });

    });

    describe('getPairsSvc', function() {

        it('expect to be defined', function() {
            expect(service.getPairsSvc).toBeDefined();
        });

        it('expect to call http with get_pairs', function() {
            var actualResponse;
            service.getPairsSvc().then(function(data) {
                actualResponse = data;
            });
            $rootScope.$digest();
            expect(httpSvc.http).toHaveBeenCalledWith('get_pairs', undefined, undefined, true);
        });

        it('expect to return list of pairs', function() {
            pairsList = [
                {
                    id: 1,
                    status: true,
                    mev: {
                        id: 1,
                        name: "MEV1001",
                        zone_id: 2,
                        zone: {
                            id: 1,
                            name: 'Kallang'
                        }
                    },
                    field_operator: {
                        id: 1,
                        name: "FO 1"
                    },
                    eht: {
                        id: 1,
                        name: "EHT1001"
                    },
                    start_date: "2016-11-22",
                    end_date: null                    
                },
                {
                    id: 2,
                    status: false,
                    mev: {
                        id: 2,
                        name: "MEV1002",
                        zone_id: 3,
                        zone: {
                            id: 1,
                            name: 'Kallang'
                        }
                    },
                    field_operator: {
                        id: 2,
                        name: "FO 2"
                    },
                    eht: null,
                    start_date: "2016-11-22",
                    end_date: "2016-11-22",
                }
            ];                    
            var actualResponse;
            var expectedResponse = [
                {
                    id: 1,
                    status: true,
                    statusLbl:'ASSETS.MISC.OK_STATUS',
                    mev: {
                        id: 1,
                        name: "MEV1001",
                        zoneId: 2,
                        zone: {
                            id: 1,
                            name: 'Kallang'
                        },
                        plateNumber: undefined
                    },
                    fieldOperator: {
                        id: 1,
                        name: "FO 1"
                    },
                    eht: {
                        id: 1,
                        name: "EHT1001"
                    },
                    startDate: "2016-11-22",
                    endDate: null,
                    scheduleTime: undefined,
                    jobs: [],                    
                    index: 0
                },
                {
                    id: 2,
                    statusLbl:'ASSETS.MISC.UNAVAILABLE_STATUS',
                    status: false,
                    mev: {
                        id: 2,
                        name: "MEV1002",
                        zoneId: 3,
                        zone: {
                            id: 1,
                            name: 'Kallang'
                        },
                        plateNumber: undefined
                    },
                    fieldOperator: {
                        id: 2,
                        name: "FO 2"
                    },
                    eht: {},
                    startDate: "2016-11-22",
                    endDate: "2016-11-22",
                    scheduleTime: undefined,
                    jobs: [],                    
                    index: 1
                }
            ];
            
            service.getPairsSvc().then(function(data) {
                actualResponse = data;              
            });
            $rootScope.$digest();
            expect(actualResponse).toEqual(expectedResponse);
        });
        
    });
    
})