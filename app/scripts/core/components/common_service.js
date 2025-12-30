/**
 * @ngdoc service
 * @name commonService
 * @module core
 *
 * @requires configHelper
 * @requires $filter
 * @requires $document
 * @requires sessionService
 * @requires ModalFactory
 * @requires $rootScope
 * @requires $q
 * @requires $timeout
 * @requires $window
 *
 * @description
 * Defines the service factory function for `common service` module
 */
(function() {
  "use strict";

  angular.module("core").service("commonService", commonService);

  commonService.$inject = [
    "configHelper",
    "$filter",
    "$document",
    "ModalFactory",
    "$rootScope",
    "$q",
    "$timeout",
    "$window"
  ];

  /**
   * @ngdoc method
   * @name commonService#commonService
   *
   * @param {service} configHelper Contains the configuration related to static data required for map like location types and job statuses
   * @param {service} $filter Built in angular service to support $filter related functionalities
   * @param {service} $document Built in angular service to support $document related functionalities
   * @param {service} sessionService Service that facilitates session related interactions
   * @param {service} ModalFactory Service that facilitates modal interactions
   * @param {service} $rootScope Built in angular service to support $rootScope related functionalities
   * @param {service} $q Service Built in angular service to support $q related functionalities
   * @param {service} $timeout Built in angular service to support $timeout related functionalities
   * @param {service} $window Built in angular service to support $window related functionalities
   *
   * @description
   * Defines service functions that invoke the utility functions needed in whole application
   */
  function commonService(
    configHelper,
    $filter,
    $document,
    ModalFactory,
    $rootScope,
    $q,
    $timeout,
    $window
  ) {
    var service = this;
    service.isEmpty = isEmpty;
    service.resetForm = resetForm;
    service.openModal = openModal;
    service.closeModal = closeModal;
    service.loadingMode = loadingMode;
    service.getEpochTimeInMs = getEpochTimeInMs;
    service.getDateInDDMMMMYYYY = getDateInDDMMMMYYYY;
    service.getDateMoreThanOneDayBehind = getDateMoreThanOneDayBehind;
    service.getUserFriendlyDateFormat = getUserFriendlyDateFormat;
    service.validateDateTimeFormat = validateDateTimeFormat;
    service.validateDateRange = validateDateRange;
    service.validateTimeRange = validateTimeRange;
    service.getUUID = getUUID;
    service.isObjPresent = isObjPresent;
    service.getObjType = getObjType;
    service.isInArray = isInArray;
    service.getUserAccessibility = getUserAccessibility;
    service.secondsToHms = secondsToHms;
    service.secondsToHm = secondsToHm;
    service.minuteToHm = minuteToHm;
    service.resizeMap = resizeMap;
    service.getPhoneNumberWithoutCountryCode = getPhoneNumberWithoutCountryCode;
    service.dateRangeValidation = dateRangeValidation;
    service.isHoursRangeValid = isHoursRangeValid;
    service.isDurationLengthWithinTimeRange = isDurationLengthWithinTimeRange;
    service.parsePhoneNumber = parsePhoneNumber;
    service.getMomentTimeFromString = getMomentTimeFromString;
    service.getDateInMsFromString = getDateInMsFromString;
    service.isValidLonLat = isValidLonLat;
    service.convertToLongLatArray = convertToLongLatArray;
    service.exportCSVFile = exportCSVFile;
    service.formatCoordsVal = formatCoordsVal;
    service.getMapBaseLayer = getMapBaseLayer;
    service.windowResize = windowResize;
    service.formatTimeFieldWithPadding = formatTimeFieldWithPadding;
    service.getOpenedModalCount = getOpenedModalCount;
    service.getAlertIcon = getAlertIcon;
    service.getAlertIconForNotificationDropdown = getAlertIconForNotificationDropdown;
    service.isPastTime = isPastTime;
    service.isPotrait = isPotrait;
    service.processErrorAndShowModal = processErrorAndShowModal;
    service.isValidEpoch = isValidEpoch;
    service.getFilteredTimeArray = getFilteredTimeArray;
    service.convertToQueryParam = convertToQueryParam;
    service.convertGeometry = convertGeometry;

    /* ======================================== Var ==================================================== */
    service.$q = $q;
    service.$timeout = $timeout;
    service.$window = $window;
    service.projection3414 = {};

    var spinner = {};
    var filter = $filter;
    var modalCount = {
      alert: 0,
      error: 0,
      success: 0,
      information: 0,
      confirmation: 0
    };

    /* ======================================== Services =============================================== */

    /* ======================================== Public Methods ========================================= */
    /**
     * @private
     * @ngdoc method
     * @name commonService#isPotrait
     *
     * @param {String} imgUri It contains data uri string of image
     *
     * @description
     * return is the image is potrate or not
     */
    function isPotrait(imgUri) {
      var deferred = $q.defer();
      var imgpath = new Image();
      imgpath.src = imgUri;
      imgpath.onload = function() {
        deferred.resolve(this.width < this.height);
      };
      return deferred.promise;
    }

    /**
     * @private
     * @ngdoc method
     * @name commonService#getAlertIcon
     *
     * @description
     * return alert icon name as per type of alert
     */
    function getAlertIcon(type) {
      var alertIcon = "emergency";
      var alertEnum = {
        emergency: ["Emergency"],
        engineOnOff: ["Engine On", "Engine Off"],
        faultyEquipment: ["Faulty Equipment"],
        idle: ["Idling"],
        maintenance: ["Maintenance"],
        outOfRange: ["Out Of Range"],
        overspeeding: ["Over Speeding"],
        jobAlert: ["Response Time", "Missed Job", "Job Delay"]
      };

      for (var key in alertEnum) {
        for (var i = 0; i < alertEnum[key].length; i++) {
          var alertStr = alertEnum[key][i];
          if (type.indexOf(alertStr) > -1) {
            alertIcon = key;
            break;
          }
        }
      }

      return alertIcon;
    }

    /**
     * @private
     * @ngdoc method
     * @name commonService#getAlertIconForNotificationDropdown
     *
     * @description
     * return alert icon name as per type of alert
     */
    function getAlertIconForNotificationDropdown(type) {
      var alertIcon = "emergency";
      var alertEnum = {
        emergency: [
          "Emergency",
          "Response Time",
          "Missed Job",
          "Job Delay"
        ],
        engineOnOff: ["Engine On", "Engine Off"],
        faultyEquipment: ["Faulty Equipment"],
        idle: ["Idling"],
        maintenance: ["Maintenance"],
        outOfRange: ["Out Of Range"],
        overspeeding: ["Over Speeding"]
      };

      for (var key in alertEnum) {
        for (var i = 0; i < alertEnum[key].length; i++) {
          var alertStr = alertEnum[key][i];
          if (type.indexOf(alertStr) > -1) {
            alertIcon = key;
            break;
          }
        }
      }

      return alertIcon;
    }

    /**
     * @private
     * @ngdoc method
     * @name commonService#windowResize
     *
     * @description
     * window resize event for ie support
     */
    function windowResize() {
      if (
        navigator.userAgent.indexOf("MSIE") !== -1 ||
        navigator.appVersion.indexOf("Trident/") > 0
      ) {
        var evt = document.createEvent("UIEvents");
        evt.initUIEvent("resize", true, false, window, 0);
        window.dispatchEvent(evt);
      } else {
        window.dispatchEvent(new Event("resize"));
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name commonService#getMapBaseLayer
     *
     * @description
     * Return Map base Layer based on config as required by OL3
     *
     * @returns {Object} object containing map base layer
     */
    function getMapBaseLayer(mode) {
      var layer = configHelper.map.layer;
      var layerObj;
      var mevLayerUrl = configHelper.map.mevLayerUrlDay;
      if (layer == "OSM") {
        layerObj = new ol.source.OSM();
      } else if (layer == "MEV") {
        var tileGrid = new ol.tilegrid.TileGrid({
          extent: configHelper.map.extent,
          resolutions: configHelper.map.resolutions,
          tileSize: [256, 256]
        });

        layerObj = new ol.source.XYZ({
          url: mevLayerUrl,
          projection: service.projection3414,
          tileUrlFunction: function(tileCoord) {
            return mevLayerUrl
              .replace("{z}", "L0" + tileCoord[0])
              .replace("{x}", "C" + padding(tileCoord[1]))
              .replace("{y}", "R" + padding(-tileCoord[2] - 1));
          },
          tileGrid: tileGrid,
          wrapX: false
        });
      }
      return layerObj;

      function padding(str) {
        str = parseInt(str, 10);
        str = str.toString(16);
        var pad = "00000000";
        var ans = pad.substring(0, pad.length - str.length) + str;
        return ans;
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name commonService#formatCoordsVal
     *
     * @param {String} geometryInfo It contains the coordinates details for the polygon
     *
     * @description
     * It formats the co-ordinates details from a string to array of coordinates, as required by OL3
     *
     * @returns {Object[]} Array object containing the formatted co-ordinates information
     */
    function formatCoordsVal(geometryInfo) {
      var coordsInfo = geometryInfo.slice(9, geometryInfo.length - 2); //Taking out the string within : POLYGON(( and )) part
      var latLongValsWithoutSplit = coordsInfo.split(",");
      return convertGeometry(latLongValsWithoutSplit);
    }
        
    function convertGeometry(infoArray) {
        var ring = [];
        angular.forEach(infoArray, function(data, id) {
        var latLongSplitted = Array.isArray(data) ? data : data.split(" ");
        if (isValidLonLat(parseFloat(latLongSplitted[0]), parseFloat(latLongSplitted[1]))) {
          ring.push(
            ol.proj.transform(
              [parseFloat(latLongSplitted[0]), parseFloat(latLongSplitted[1])],
              "EPSG:4326",
              "EPSG:3414"
            )
          );
        }
      });
      return ring;
    }

    /**
     * @private
     * @ngdoc method
     * @name commonService#isValidLonLat
     *
     * @param {Number} lon contains the coordinates details for the longitude
     * @param {Number} lat contains the coordinates details for the latitude
     *
     * @description
     * Checks if latitude belongs with -90 to 90 or longitude -180 to 180 range.
     *
     * @returns {boolean} contains if the latitude and longitude are valid or not
     */
    function isValidLonLat(lon, lat) {
      if (
        isObjPresent(lon) &&
        isObjPresent(lat) &&
        Number(lat) > -90 &&
        Number(lat) < 90 &&
        Number(lon) > -180 &&
        Number(lon) < 180
      ) {
        return true;
      } else {
        return false;
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name commonService#convertToLongLatArray
     *
     * @param {Number} lon contains the coordinates details for the longitude
     * @param {Number} lat contains the coordinates details for the latitude
     *
     * @description
     * convert 6 decimal place long lat.
     *
     * @returns {Array} contains longitude and latitude
     */
    function convertToLongLatArray(lon, lat) {
      return [Number(Number(lon).toFixed(6)), Number(Number(lat).toFixed(6))];
    }

    /**
     * @private
     * @ngdoc method
     * @name commonService#formatTimeFieldWithPadding
     *
     * @param {Number} time contains hour or minute value
     *
     * @description
     * It appends zero prefix to maintain HH:mm format
     *
     * @returns {String} contains generated time
     */
    function formatTimeFieldWithPadding(time) {
      var time = (isNaN(time) || time == "" || time == null || time == undefined) ? 0 : time;

      if (time < 10) {
        return "0" + parseInt(time);
      } else {
        return time;
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name commonService#getDateInMsFromString
     *
     * @param {object} dateString Contains the date
     *
     * @description
     * Returns miliseconds value of a date
     */
    function getDateInMsFromString(dateString) {
      var dateArr = dateString.split(" ");
      var day = Number(dateArr[1]);
      var month = -1;
      if (dateArr[0] === "January") {
        month = 0;
      } else if (dateArr[0] === "February") {
        month = 1;
      } else if (dateArr[0] === "March") {
        month = 2;
      } else if (dateArr[0] === "April") {
        month = 3;
      } else if (dateArr[0] === "May") {
        month = 4;
      } else if (dateArr[0] === "June") {
        month = 5;
      } else if (dateArr[0] === "July") {
        month = 6;
      } else if (dateArr[0] === "August") {
        month = 7;
      } else if (dateArr[0] === "September") {
        month = 8;
      } else if (dateArr[0] === "October") {
        month = 9;
      } else if (dateArr[0] === "November") {
        month = 10;
      } else if (dateArr[0] === "December") {
        month = 11;
      }
      var year = Number(dateArr[2]);
      return new Date(Date.UTC(year, month, day, 12, 0, 0));
    }

    /**
     * @ngdoc method
     * @name commonService#dateRangeValidation
     *
     * @param {date} startDate Contains start date of particular functionalities to check
     * @param {date} endDate Contains end date of particular functionalities to check
     *
     * @description
     * Validates if the provided end date is after it start date.
     *
     * @returns {boolean} Returns true if start date is before end date, otherwise returns false.
     */
    function dateRangeValidation(startDate, endDate) {
      if (isObjPresent(startDate) && isObjPresent(endDate)) {
        var dateObj = {};
        dateObj.start_date = moment(startDate).format("YYYY-MM-DD");
        dateObj.end_date = moment(endDate).format("YYYY-MM-DD");
        return moment(dateObj.end_date).isSameOrAfter(
          dateObj.start_date,
          "day"
        );
      }
    }

    /**
     * @ngdoc method
     * @name commonService#validateDateTimeFormat
     *
     * @param {string} datetime Datetime string whose format is to be validated
     * @param {string} format Format against which datetime argument format is to be validated against
     *
     * @description
     * Validates if the datetime string is in the expected format
     */
    function validateDateTimeFormat(datetime, format) {
      // momentjs treates 24:00 as a valid hour.    
      if(format == "HH:mm" && datetime == "24:00") {
          return false;
      }
      return moment(datetime, format, true).isValid();
    }

    /**
     * @ngdoc method
     * @name commonService#isHoursRangeValid
     *
     * @param {date} startTime Contains start time to check
     * @param {date} endTime Contains end time to check
     *
     * @description
     * Validates if the provided start time , end time range is valid or not i.e start time is before end time or not
     *
     * @returns {boolean} Returns true if validation passes, otherwise returns false.
     */
    function isHoursRangeValid(startTime, endTime) {
      var parsedStartTime,
        parsedEndTime,
        isStartTimeBeforeEndTime,
        isValidHours;
      if (isObjPresent(startTime) && isObjPresent(endTime)) {
        isValidHours =
          validateDateTimeFormat(startTime, "HH:mm") &&
          validateDateTimeFormat(endTime, "HH:mm");
        parsedStartTime = moment(startTime, "HH:mm");
        parsedEndTime = moment(endTime, "HH:mm");
        isStartTimeBeforeEndTime = parsedStartTime.isBefore(parsedEndTime);

        return isValidHours && isStartTimeBeforeEndTime;
      } else {
        return false;
      }
    }

    /**
     * @ngdoc method
     * @name commonService#isDurationLengthWithinTimeRange
     *
     * @param {date} startTime Contains start time to check
     * @param {date} endTime Contains end time to check
     * @param {date} duration Contains duration time to check
     *
     * @description
     * Validates if the provided start time , end time are within duration provided by the user.
     *
     * @returns {boolean} Returns true if validation passes, otherwise returns false.
     */
    function isDurationLengthWithinTimeRange(startTime, endTime, duration) {
      if (
        isObjPresent(startTime) &&
        isObjPresent(endTime) &&
        isObjPresent(duration)
      ) {
        var startTime = startTime.split(":");
        var endTime = endTime.split(":");
        var duration = duration.split(":");

        if (
          startTime.length == 2 &&
          endTime.length == 2 &&
          duration.length == 2
        ) {
          var diffInHrs = parseInt(endTime[0]) - parseInt(startTime[0]);
          var diffInMins = parseInt(endTime[1]) - parseInt(startTime[1]);

          var totalTimeEstimated = diffInHrs * 60 + diffInMins;

          var durationEstimated =
            parseInt(duration[0]) * 60 + parseInt(duration[1]);

          if (durationEstimated <= totalTimeEstimated) {
            return true;
          }
        }
      }
      return false;
    }

    /**
     * @ngdoc method
     * @name commonService#isValidEpoch
     *
     * @param {Integer} timestamp Contains integer value
     *
     * @description
     * Validates if the provided integer value is a valid Epoch time.
     *
     * @returns {boolean} Returns true if validation passes, otherwise returns false.
     */
    function isValidEpoch(timestamp) {
      if (!timestamp) {
        return false;
      }

      try {
        var isValid =
          moment.unix(timestamp).isValid() &&
          moment.unix(timestamp).year() > 1970 &&
          timestamp.toString().length == 10;
        return isValid;
      } catch (e) {
        return false;
      }
    }

    /**
     * @ngdoc method
     * @name commonService#getPhoneNumberWithoutCountryCode
     *
     * @param {String} phoneNumber Contains phone number of an assets
     *
     * @description
     * It parses the phone number from "countrycode-number" format viz. 65-1234567
     *
     * @returns {number} Returns number field from phone number except country code value
     */
    function getPhoneNumberWithoutCountryCode(phoneNumber) {
      if (isObjPresent(phoneNumber)) {
        var splittedPhoneNumber = phoneNumber.split("-");
        if (splittedPhoneNumber.length > 2) {
          throw new Error("Invalid phone number format.");
        } else if (splittedPhoneNumber.length == 2) {
          return splittedPhoneNumber[1];
        } else {
          return splittedPhoneNumber[0];
        }
      }
    }

    /**
     * @ngdoc method
     * @name commonService#parsePhoneNumber
     *
     * @param {string} phoneNumber Contains phone number in countrycode-number format, viz. 65-1234567
     *
     * @description
     * It parses the phoneNumber and separates the country code and number. If the phoneNumber field contains hyphen it will parse it to
     * country code and number , if the country code data is not present it will send a blank value in country code field.
     * If the phoneNumber does not contain a hyphen it will simply return the object with country code set to blank value
     * and number being set to the phoneNumber field passed.
     *
     * @returns {Object} Returns an object with country code and number
     */
    function parsePhoneNumber(phoneNumber) {
      if (phoneNumber.indexOf("-") == -1) {
        return {
          countryCode: "",
          number: phoneNumber
        };
      } else {
        var phoneNumberSplitArr = phoneNumber.split("-");
        if (phoneNumberSplitArr.length == 2) {
          return {
            countryCode: phoneNumberSplitArr[0],
            number: phoneNumberSplitArr[1]
          };
        } else {
          return {
            countryCode: "",
            number: phoneNumberSplitArr[1]
          };
        }
      }
    }

    /**
     * @ngdoc method
     * @name commonService#getMomentTimeFromString
     *
     * @param {string} date Contains date
     * @param {string} time Contains time in HH:mm format
     *
     * @description
     * It parses the date and time to generate equivalent unix timestamp
     *
     * @returns {Object} Returns unix timestamp of provided date and time
     */
    function getMomentTimeFromString(date, time) {
      if (isObjPresent(date) && isObjPresent(time) && moment(date).isValid) {
        var dateTimeString = moment(date).format("YYYY-MM-DD") + " " + time;
        return moment(dateTimeString, "YYYY-MM-DD HH:mm");
      }
      return null;
    }

    /**
     * @ngdoc method
     * @name commonService#minuteToHm
     *
     * @param {number} numberOfMinute is number of minute
     *
     * @description
     * It parses the time to format in HH:mm
     *
     * @returns {string} Returns in HH:mm format
     */
    function minuteToHm(numberOfMinute) {
      numberOfMinute = Number(numberOfMinute);
      var h = Math.floor(numberOfMinute / 60);
      var m = Math.floor(numberOfMinute % 60);
      return ("0" + h).slice(-2) + ":" + ("0" + m).slice(-2);
    }

    function resizeMap() {
      $timeout(function() {
        if (
          navigator.userAgent.indexOf("MSIE") !== -1 ||
          navigator.appVersion.indexOf("Trident/") > 0
        ) {
          var evt = document.createEvent("UIEvents");
          evt.initUIEvent("resize", true, false, window, 0);
          window.dispatchEvent(evt);
        } else {
          window.dispatchEvent(new Event("resize"));
        }
      }, 100);
    }

    /**
     * @ngdoc method
     * @name commonService#secondsToHms
     *
     * @param {number} numberOfSeconds is number of seconds
     *
     * @description
     * It parses the time to format in HH:mm:ss
     *
     * @returns {string} Returns in HH:mm:ss format
     */
    function secondsToHms(numberOfSeconds) {
      numberOfSeconds = Number(numberOfSeconds);
      var h = Math.floor(numberOfSeconds / 3600);
      var m = Math.floor((numberOfSeconds % 3600) / 60);
      var s = Math.floor((numberOfSeconds % 3600) % 60);
      return (
        (h > 0 ? h + ":" + (m < 10 ? "0" : "") : "00:") +
        m +
        ":" +
        (s < 10 ? "0" : "") +
        s
      );
    }

    /**
     * @ngdoc method
     * @name commonService#secondsToHm
     *
     * @param {number} numberOfSeconds is number of seconds
     *
     * @description
     * It parses the time to format in HH:mm
     *
     * @returns {string} Returns in HH:mm format
     */
    function secondsToHm(numberOfSeconds) {
      numberOfSeconds = Number(numberOfSeconds);
      var h = Math.floor(numberOfSeconds / 3600);
      var m = Math.floor((numberOfSeconds % 3600) / 60);
      var s = Math.floor((numberOfSeconds % 3600) % 60);
      return (h > 0 ? h + ":" + (m < 10 ? "0" : "") : "00:") + m;
    }

    /**
     * @ngdoc method
     * @name commonService#isPastTime
     *
     * @param {string} time Contains number in HH:mm format
     * @param {string} date Contains enforcement date in `YYYY-MM-DD` format
     *
     * @description
     * It parses the passed time attribute with respect to current time and date to check if the time is already passed.
     *
     * @returns {boolean} Returns false if the time is not in past else true
     */
    function isPastTime(time, date) {
      var date = date || moment().format("YYYY-MM-DD");

      if (moment(date, "YYYY-MM-DD").isAfter(moment(), "day")) {
        //If passed date in future, all time fields are ok
        return false;
      }

      if (moment(date, "YYYY-MM-DD").isBefore(moment(), "day")) {
        //If passed date in past, time fields are in past
        return true;
      }

      if (time.indexOf(":") > -1) {
        var currentTime = moment();
        var timeToCompare = moment(time, "HH:mm");

        if (timeToCompare.isSameOrAfter(currentTime)) {
          return false;
        }
      }
      return true;
    }

    function isInArray(value, array) {
      return array.indexOf(value) > -1;
    }

    function getObjType(object) {
      // Would really appreciate a unit test to test all for this as manual testing didn't cover everything
      var prop = {
        "[object Object]": "object",
        "[object Array]": "array",
        "[object String]": "string",
        "[object Boolean]": "boolean",
        "[object Number]": "number",
        "[object Null]": "null",
        "[object Undefined]": "undefined",
        "[object Function]": "function",
        "[object Date]": "date",
        "[object HTMLDivElement]": "htmlDivElement",
        "[object HTMLCollection]": "htmlCollection",
        "[object Blob]": "blob",
        "[object File]": "file",
        "[object MouseEvent]": "mouse_event",
        "[object PointerEvent]": "pointer_event", //IE11 specific
        "[object KeyboardEvent]": "keyboard_event"
      };
      return prop[Object.prototype.toString.call(object)];
    }

    /**
     * Thie method is inspired by rails .blank? method. This method check for is present (opposite of is blank)
     *     Rails .blank? method:
     *         - null.blank? => true
     *         - false.blank? => true
     *         - [].blank? => true
     *         - {}.blank? => true
     *         - ''.blank? => true
     *         - 5.blank? => false
     *         - 0.blank? => false
     *     Added another check is to check for function.
     *     An empty function is:
     *         - function () { }
     *         - function(param1, param2, param3) { }
     *     A non empty function is:
     *         - function() { console.log(); }
     *     This will just check if its empty or not and not check if its syntatically correct or not
     * @param  {object}  obj [Since everything in javascript is considered an object, just pass in anything]
     * @return {Boolean}     [If its not blank, then will return true. Else, it will return false]
     */
    function isObjPresent(obj) {
      var type = getObjType(obj);
      if (type === "object") {
        // The code below uses the Object.keys() function from ECMA Script 5+ specification. However, to ensure it can run for < ECMA Script 5, this is commented out
        // var objLength = Object.keys(obj).length;
        // if(objLength > 0) {
        //     return true;
        // } else if (objLength == 0) {
        //     return false;
        // } else {
        //     throw new Error(obj + ' comes to object if-else but the length is neither 0 or more than 0');
        // }

        for (var key in obj) {
          if (obj.hasOwnProperty(key)) {
            return true;
          }
        }
        return false;
      } else if (type === "array") {
        if (obj.length > 0) {
          return true;
        } else if (obj.length == 0) {
          return false;
        } else {
          throw new Error(
            obj +
              " comes to array if-else but the length is neither 0 or more than 0"
          );
        }
      } else if (type === "string") {
        if (obj.length > 0) {
          return true;
        } else if (obj.length == 0) {
          return false;
        } else {
          throw new Error(
            obj +
              " comes to string if-else but the length its not 0 or more than 0"
          );
        }
      } else if (type === "boolean") {
        if (obj === true) {
          return true;
        } else if (obj === false) {
          return false;
        } else {
          throw new Error(
            obj + " comes to boolean if-else but is neither true or false"
          );
        }
      } else if (type === "number") {
        return true; // We assume if the obj passed in is a number, that means it has a value and thus present (either negative or positive value)
      } else if (type === "null") {
        return false;
      } else if (type === "undefined") {
        return false;
      } else if (type === "function") {
        var tmpStr = obj.toString();
        var tmpStr2 = tmpStr
          .substring(tmpStr.indexOf("{") + 1, tmpStr.indexOf("}"))
          .trim()
          .replace(/\r?\n|\r/g, ""); // The RegEx here is to check for: arriage Return (CR, \r, on older Macs), Line Feed (LF, \n, on Unices incl. Linux) or CR followed by LF (\r\n, on WinDOS)
        if (isObjPresent(tmpStr2)) {
          return true;
        } else {
          return false;
        }
      } else if (type === "date") {
        if (isNaN(obj.getTime())) {
          return false; // Date is invalid
        } else {
          return true; // Date is valid
        }
      } else if (type === "htmlDivElement") {
        if (type.toString().length > 0) {
          return true;
        } else {
          return false;
        }
      } else if (type === "htmlCollection") {
        if (obj.length > 0) {
          return true;
        } else if (obj.length == 0) {
          return false;
        } else {
          throw new Error(
            obj +
              " comes to htmlCollection if-else but the length is neither 0 or more than 0"
          );
        }
      } else if (type === "blob") {
        if (obj.size > 0) {
          return true;
        } else {
          return false;
        }
      } else if (type === "file") {
        for (var key in obj) {
          if (obj.hasOwnProperty(key)) {
            return true;
          }
        }
        return true;
      } else if (type === "mouse_event" || type === "pointer_event") {
        return true;
      } else if (type === "keyboard_event") {
        return true;
      } else {
        throw new Error(
          Object.prototype.toString.call(obj) + " type is not supported yet"
        );
      }
    }

    function getEpochTimeInMs(epochDateTime) {
        if (!isObjPresent(epochDateTime)) {
            return '';
        }
        
        var totalNoOfCharForCurrentTimeInSeconds = Number(Math.floor(Date.now() / 1000)).toString().length;
        var totalNoOfCharForCurrentTimeInMilliseconds = Number(Date.now()).toString().length;
        if (epochDateTime && Number(epochDateTime).toString().length == totalNoOfCharForCurrentTimeInMilliseconds) {
            return epochDateTime * 1;
        } else if (epochDateTime && Number(epochDateTime).toString().length == totalNoOfCharForCurrentTimeInSeconds) {
            return epochDateTime * 1000;
        } else {
            throw new TypeError(
                "Parameter passed in is not in seconds or milliseconds: " +
                epochDateTime
            );
        }
    }

    function getDateInDDMMMMYYYY(dateTimeInEpoch) {
      // Will return dd MMMM YYYY : 01 Jan 2012
      try {
        var dateTimeInNumber = Number(dateTimeInEpoch);
        var month = new Date(dateTimeInNumber).getMonth();
        var monthInString = "";

        if (month == 0) {
          monthInString = "Jan";
        } else if (month == 1) {
          monthInString = "Feb";
        } else if (month == 2) {
          monthInString = "Mac";
        } else if (month == 3) {
          monthInString = "Apr";
        } else if (month == 4) {
          monthInString = "May";
        } else if (month == 5) {
          monthInString = "Jun";
        } else if (month == 6) {
          monthInString = "Jul";
        } else if (month == 7) {
          monthInString = "Aug";
        } else if (month == 8) {
          monthInString = "Sept";
        } else if (month == 9) {
          monthInString = "Oct";
        } else if (month == 10) {
          monthInString = "Nov";
        } else if (month == 11) {
          monthInString = "Dec";
        }

        return (
          new Date(Number(dateTimeInEpoch)).getDate() +
          " " +
          monthInString +
          " " +
          new Date(Number(dateTimeInEpoch)).getFullYear()
        );
      } catch (e) {
        if (isObjPresent(e) == true) {
          throw new Error(e);
        } else {
          throw new Error("date time is not in number: " + dateTimeInEpoch);
        }
      }
    }

    // Will return undefined if the passed in date time value is > 1 day behind
    function getDateMoreThanOneDayBehind(epochDateTime) {
      var yesterdayDate = new Date();
      yesterdayDate.setDate(yesterdayDate.getDate() - 1);
      var yesterday = new Date(
        yesterdayDate.getFullYear(),
        yesterdayDate.getMonth(),
        yesterdayDate.getDate()
      );

      if (getEpochTimeInMs(epochDateTime) < yesterday.getTime()) {
        return undefined;
      } else {
        return yesterdayDate;
      }
    }

    function getUserFriendlyDateFormat(epochDateTime) {
      var createAtInSimpleLanguage = "";
      if (isObjPresent(epochDateTime)) {
        var yesterdayDate = getDateMoreThanOneDayBehind(epochDateTime);
        var createAtDateTime = getEpochTimeInMs(epochDateTime); // Require it to be in MS cause angular filter work on MS only

        if (
          new Date(createAtDateTime).toDateString() ==
          new Date(Date.now()).toDateString()
        ) {
          // This means the date is today
          createAtInSimpleLanguage = moment(
            createAtDateTime / 1000,
            "X"
          ).fromNow(); // Need be in Seconds cause moment uses Seconds
          createAtInSimpleLanguage = createAtInSimpleLanguage.replace(
            "minutes",
            "mins"
          );
        } else {
          if (isObjPresent(yesterdayDate)) {
            createAtInSimpleLanguage =
              "yesterday " + filter("date")(createAtDateTime, "hh:mm a");
          } else {
            createAtInSimpleLanguage = filter("date")(
              createAtDateTime,
              "dd MMM yyyy HH:mm"
            );
          }
        }
      }

      return createAtInSimpleLanguage;
    }

    /**
     * @ngdoc method
     * @name commonService#validateDateRange
     *
     * @param {string} startDate Start date argument string
     * @param {string} endDate End date argument string
     * @param {string} format Format in which the date arguments are in. Defaults to 'YYYY-MM-DD'
     *
     * @description
     * Validates if the end date is after the start date.
     * Returns true if found to be later, else returns false.
     */
    function validateDateRange(startDate, endDate, format) {
      if (!isObjPresent(format)) {
        format = "YYYY-MM-DD";
      }
      var dateObj = {};
      dateObj.startDate = moment(startDate).format(format);
      dateObj.endDate = moment(endDate).format(format);
      return moment(dateObj.endDate).isSameOrAfter(dateObj.startDate, "day");
    }

    /**
     * @ngdoc method
     * @name commonService#validateTimeRange
     *
     * @param {string} startTime Start time argument string
     * @param {string} endTime End time argument string
     * @param {string} format Format in which the time arguments are in. Defaults to 'HH:mm'
     *
     * @description
     * Validates if the end time is after the start time.
     * Returns true if found to be later, else returns false.
     */
    function validateTimeRange(startTime, endTime, format) {
      if (!isObjPresent(format)) {
        format = "HH:mm";
      }
      var timeObj = {};
      timeObj.startTime = moment(startTime, format).format(
        "YYYY-MM-DD " + format
      );
      timeObj.endTime = moment(endTime, format).format("YYYY-MM-DD " + format);
      return moment(timeObj.endTime).isAfter(timeObj.startTime, "min");
    }

    function loadingMode(isLoading, containerIdToAddThisLoader, cssObj) {
      if (isLoading === true || isLoading === false) {
        if (isLoading == true) {
          if (isObjPresent(containerIdToAddThisLoader) == true) {
            var dom = angular.element(
              document.getElementById(containerIdToAddThisLoader)
            );
            var position = isObjPresent(cssObj.position)
              ? "position:" + cssObj.position
              : "absolute";
            // dom.css("position", position); // This has to be double "" as '' does not work.
            var loadingHtml = angular.element(
              '<div id="loadingContainer" style="' +
                position +
                '"><div id="spinner' +
                containerIdToAddThisLoader +
                '" class="overlaySpinner">' +
                '<span class="psinnerBar bar1"></span>' +
                '<span class="psinnerBar bar2"></span>' +
                '<span class="psinnerBar bar3"></span>' +
                '<span class="psinnerBar bar4"></span>' +
                "</div></div>"
            );
            dom.append(loadingHtml);
          } else {
            var loadingHtml =
              '<div id="loadingContainer"><div id="spinner" class="overlaySpinner">' +
              '<span class="psinnerBar bar1"></span>' +
              '<span class="psinnerBar bar2"></span>' +
              '<span class="psinnerBar bar3"></span>' +
              '<span class="psinnerBar bar4"></span>' +
              "</div></div>";
            var body = $document.find("body").eq(0);
            body.append(loadingHtml);
          }
        } else {
          if (isObjPresent(containerIdToAddThisLoader)) {
            var id = isObjPresent(containerIdToAddThisLoader)
              ? "spinner" + containerIdToAddThisLoader
              : "spinner";

            if (isObjPresent(spinner[id])) {
              angular.element(document.getElementById(id).parentNode).remove();
            }
          } else {
            angular
              .element(document.getElementById("spinner").parentNode)
              .remove();
          }
        }
      } else {
        throw new Error("Parameter can only be TRUE or FALSE");
      }
    }

    function closeModal(modalObj, modalName) {
      decrementModalCount(modalName);
      modalObj.deactivate();
      $timeout(function() {
        modalObj.destroy();
      }, 1000);
    }

    /**
     * @ngdoc method
     * @name commonService#getOpenedModalCount
     *
     * @param {string} modalType Contains type of modal e.g- alert,success etc
     *
     * @description
     * Returns modal type count, currently open in browser
     */
    function getOpenedModalCount(modalType) {
      return modalCount[modalType];
    }

    /**
     * @ngdoc method
     * @name commonService#decrementModalCount
     *
     * @param {string} modalType Contains type of modal e.g- alert,success etc
     *
     * @description
     * This method is called when modal is been closed, it decreses the open modal count values.
     */
    function decrementModalCount(modalName) {
      modalCount[modalName] =
        modalCount[modalName] > 0 ? modalCount[modalName] - 1 : 0;
    }

    function openModal(modalName, modalObj, dataObj) {
      var modal = {};
      modalCount[modalName] = modalCount[modalName] + 1;
      if (modalName === "alert") {
        var tempObj = {
          msgList: dataObj.msgList,
          yesBtn: {
            icon: "circle-with-tick",
            label: "yes",
            fn: function() {
              closeModal(modal, modalName);
              if (isObjPresent(dataObj.yesBtn)) {
                dataObj.yesBtn();
              }
            }
          },
          noBtn: {
            icon: "circle-with-cross",
            label: "no",
            fn: function() {
              closeModal(modal, modalName);
              if (isObjPresent(dataObj.noBtn)) {
                dataObj.noBtn();
              }
            }
          }
        };

        modal = new ModalFactory({
          class: "default dialog",
          overlay: "true",
          overlayClose: "false",
          templateUrl: "views/dialogs/alertDialog.html",
          contentScope: {
            obj: tempObj,
            close: function() {
              decrementModalCount(modalName);
              modal.deactivate();
              $timeout(function() {
                modal.destroy();
              }, 1000);
            }
          }
        });

        modal.activate();
      } else if (modalName === "error") {
        // This is exact same as 'alert' but only with 1 button instead of 2
        var tempObj = {
          type: dataObj.type,
          msgList: dataObj.msgList,
          okBtn: {
            icon: "circle-with-tick",
            label: "ok",
            fn: function() {
              closeModal(modal, modalName);
              if (isObjPresent(dataObj.okBtn)) {
                dataObj.okBtn();
              }
            }
          }
        };

        modal = new ModalFactory({
          class: "default dialog",
          overlay: "true",
          overlayClose: "false",
          templateUrl: "views/dialogs/errorDialog.html",
          contentScope: {
            obj: tempObj,
            close: function() {
              decrementModalCount(modalName);
              modal.deactivate();
              $timeout(function() {
                modal.destroy();
              }, 1000);
            }
          }
        });

        modal.activate();
      } else if (modalName === "success") {
        var tempObj = {
          msgList: dataObj.msgList,
          okBtn: {
            icon: "circle-with-tick",
            label: "ok",
            fn: function() {
              closeModal(modal, modalName);
              if (isObjPresent(dataObj.okBtn)) {
                dataObj.okBtn();
              }
            }
          }
        };

        modal = new ModalFactory({
          class: "default dialog",
          overlay: "true",
          overlayClose: "false",
          templateUrl: "views/dialogs/successDialog.html",
          contentScope: {
            obj: tempObj,
            close: function() {
              decrementModalCount(modalName);
              modal.deactivate();
              $timeout(function() {
                modal.destroy();
              }, 1000);
            }
          }
        });

        modal.activate();
      } else if (modalName === "information") {
        var tempObj = {
          msgList: dataObj.msgList,
          btnList: dataObj.btnList
        };

        modal = new ModalFactory({
          class: "default dialog",
          overlay: "true",
          overlayClose: "false",
          templateUrl: "views/dialogs/informationDialog.html",
          contentScope: {
            close: function() {
              decrementModalCount(modalName);
              modal.deactivate();
              $timeout(function() {
                modal.destroy();
              }, 1000);
            },
            obj: tempObj
          }
        });

        modal.activate();
      } else if (modalName == "confirmation") {
        modal = new ModalFactory({
          class: "default dialog",
          overlay: "true",
          overlayClose: "false",
          templateUrl: "views/dialogs/confirmationDialog.html",
          contentScope: {
            close: function() {
              decrementModalCount(modalName);
              modal.deactivate();
              $timeout(function() {
                modal.destroy();
              }, 1000);
            },
            obj: modalObj
          }
        });

        modal.activate();
      
      } else if (modalName == "confirmationWithInput") {
        // This will display modal with text input.
        // Added for EEP Carpark. Redmine: https://qi.tools/redmine/issues/101206
        modal = new ModalFactory({
          class: "default dialog",
          overlay: "true",
          overlayClose: "false",
          templateUrl: "views/dialogs/confirmationWithInputDialog.html",
          contentScope: {
            close: function() {
              decrementModalCount(modalName);
              modal.deactivate();
              $timeout(function() {
                modal.destroy();
              }, 1000);
            },
            obj: modalObj
          }
        });

        modal.activate();
      } else {
        throw new Error("Modal name of " + modalName + " does not exist");
      }

      if (isObjPresent(modal)) {
        return modal;
      }
    }

    function resetForm(formName, formObj) {
      formName.$setPristine();
      angular.copy({}, formObj);
    }

    function isEmpty(obj) {
      if (obj === void 0) {
        return true;
      }

      for (var prop in obj) {
        if (obj[prop] === void 0) {
          delete obj[prop];
        }
        if (obj.hasOwnProperty(prop)) {
          return false;
        }
      }

      return true;
    }

    /**
     * Fast UUID generator, RFC4122 version 4 compliant.
     *
     * Don't understand how it works? Please visit the link as shown below. Its not meant to be readable as much as its meant to be fast
     *
     * @author Jeff Ward (jcward.com).
     * @license MIT license
     * @link http://stackoverflow.com/questions/105034/how-to-create-a-guid-uuid-in-javascript/21963136#21963136
     **/
    function getUUID() {
      var lut = [];
      for (var i = 0; i < 256; i++) {
        lut[i] = (i < 16 ? "0" : "") + i.toString(16);
      }
      var d0 = (Math.random() * 0xffffffff) | 0;
      var d1 = (Math.random() * 0xffffffff) | 0;
      var d2 = (Math.random() * 0xffffffff) | 0;
      var d3 = (Math.random() * 0xffffffff) | 0;
      return (
        lut[d0 & 0xff] +
        lut[(d0 >> 8) & 0xff] +
        lut[(d0 >> 16) & 0xff] +
        lut[(d0 >> 24) & 0xff] +
        "-" +
        lut[d1 & 0xff] +
        lut[(d1 >> 8) & 0xff] +
        "-" +
        lut[((d1 >> 16) & 0x0f) | 0x40] +
        lut[(d1 >> 24) & 0xff] +
        "-" +
        lut[(d2 & 0x3f) | 0x80] +
        lut[(d2 >> 8) & 0xff] +
        "-" +
        lut[(d2 >> 16) & 0xff] +
        lut[(d2 >> 24) & 0xff] +
        lut[d3 & 0xff] +
        lut[(d3 >> 8) & 0xff] +
        lut[(d3 >> 16) & 0xff] +
        lut[(d3 >> 24) & 0xff]
      );
    }

    function getUserAccessibility() {
      return {
        module: sessionSvc.userData.module_accessibility,
        roles: {}
      };
    }

    /**
     * @ngdoc method
     * @name commonService#exportCSVFile
     *
     * @param {object} jsonObject It is the main param of this functions which holds several attributes for more see description.
     *
     * @description
     * This is a utility function which take a json paramiter and convert it to excel and dowloads to FE side.
     * the parameter holds three attribute 1>data (mandatory) which holds the csv main data preferably in 2d array. 2>fileName (optional) the name of the exported file. 3>header (optional) if you want to specify csv header separately.
     */
    function exportCSVFile(jsonObject) {
      if (!jsonObject.data) {
        jsonObject.data = [];
      }
      if (jsonObject.header) {
        jsonObject.data.unshift(jsonObject.header);
      }

      var blob = convertToCSVString(jsonObject.data);
      downloadFlie(blob, jsonObject.fileName);

      function downloadFlie(blob, fileTitle) {
        var exportedFilenmae = fileTitle + ".csv" || "export.csv";
        if (navigator.msSaveBlob) {
          // IE 10+
          navigator.msSaveBlob(blob, exportedFilenmae);
        } else {
          var link = document.createElement("a");
          if (link.download !== undefined) {
            var url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", exportedFilenmae);
            link.style.visibility = "hidden";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        }
      }

      function convertToCSVString(objArray) {
        var array =
          typeof objArray != "object" ? JSON.parse(objArray) : objArray;
        var str = "";
        for (var i = 0; i < array.length; i++) {
          var line = "";
          for (var index in array[i]) {
            if (line != "") {
              line += ",";
            }
            var field = array[i][index];
            field = field || "";
            field = field.toString().replace(/"/g, "''");
            line += '"' + field + '"';
          }
          str += line + "\r\n";
        }
        var csv = new Blob([str], {
          type: "text/csv;charset=utf-8;"
        });
        return csv;
      }
    }

    /**
     * @ngdoc method
     * @name commonService#processErrorAndShowModal
     *
     * @param {Object} err Contains error object
     *
     * @description
     * This method is to process the error object and show error modal.
     */
    function processErrorAndShowModal(err) {
      if (isObjPresent(err.message) && isObjPresent(err.data)) {
        var errorListObj = {
          type: "errorList",
          errorMsgList:
            err.data instanceof Array
              ? err.data
              : JSON.parse("[" + err.data + "]")
        };
        var dataObj = {
          type: "modalWithErrorMsg",
          msgList: [JSON.parse(JSON.stringify(err.message)), errorListObj]
        };
      } else {
        var dataObj = {
          msgList: [JSON.parse(JSON.stringify(err.message))],
          okBtn: function() {}
        };
      }
      openModal("error", undefined, dataObj);
    }

    /**
     * @ngdoc method
     * @name commonService#getFilteredTimeArray
     *
     * @param {Array} array Contains array of objects
     * @param {String} propName Contains prop name for object to match with
     * @param {String} valueToMatch Contains value to match
     *
     * @description
     * This method is to get the alerts array index for the passed value
     */
    function getFilteredTimeArray(array, propName, valueToMatch) {
      var array = array.filter(function(el) {
        if (el.type == "Faulty Equipment") {
          var elementMomentDatetime = moment(getEpochTimeInMs(el[propName]));
          var matchMomentDatetime = moment(valueToMatch);
          var isSameTime = elementMomentDatetime.isSame(
            matchMomentDatetime,
            "minute"
          );
          return isSameTime;
        } else {
          var elementSecondDatetime = el[propName];
          var matchSecondDatetime = valueToMatch / 1000;
          return elementSecondDatetime == matchSecondDatetime;
        }
      });

      return array;
    }
      
    /**
     * @ngdoc method
     * @name commonService#convertToQueryParam
     *
     * @param {Object} params Contains object to convert to a query param
     *
     * @description
     * This method will convert an object to a query param string
     */
    function convertToQueryParam(params) {
      var queryString = Object.keys(params).map(function (key) {
        var isParamValueAvailable = params[key] || params[key] == 0;
        return isParamValueAvailable && key + '=' + params[key]
      }).join('&');

      return queryString;
    }

    /* ======================================== Private Methods ======================================== */
    function init() {
      proj4.defs(
        "EPSG:3414",
        "+proj=tmerc +lat_0=1.366666666666667 +lon_0=103.8333333333333 +k=1 +x_0=28001.642 +y_0=38744.572 +ellps=WGS84 +units=m +no_defs"
      );
      service.projection3414 = new ol.proj.Projection({
        code: "EPSG:3414",
        extent: configHelper.map.extent,
        units: "m"
      });
    }

    init();
  }
})();
