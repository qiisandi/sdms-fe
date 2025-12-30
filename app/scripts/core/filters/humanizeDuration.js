(function() {
  "use strict";

  angular.module("core").filter("humanizeDuration", function(commonService) {
    return function(durationInSeconds) {
      var SECONDS_IN_ONE_DAY = 86400;
      var SECONDS_IN_ONE_HOUR = 3600;
      var SECONDS_IN_ONE_MIN = 60;
      var dayString = "";
      var hourString = "";
      var minString = "";
      var humanizedDurationString = "";

      var cmnSvc = commonService;

      if (cmnSvc.isObjPresent(durationInSeconds)) {
        var seconds = durationInSeconds;
        if (seconds / SECONDS_IN_ONE_DAY >= 1) {
          dayString = parseInt(seconds / SECONDS_IN_ONE_DAY).toString();
          seconds = seconds % SECONDS_IN_ONE_DAY;
          if (parseInt(dayString) == 1)
            humanizedDurationString += dayString + " day";
          else humanizedDurationString += dayString + " days";
        }
        if (seconds / SECONDS_IN_ONE_HOUR >= 1) {
          hourString = parseInt(seconds / SECONDS_IN_ONE_HOUR).toString();
          seconds = seconds % SECONDS_IN_ONE_HOUR;
          if (humanizedDurationString != "") humanizedDurationString += " ";
          if (parseInt(hourString) == 1)
            humanizedDurationString += hourString + " hr";
          else humanizedDurationString += hourString + " hrs";
        }
        if (seconds / SECONDS_IN_ONE_MIN >= 1) {
          minString = parseInt(seconds / SECONDS_IN_ONE_MIN).toString();
          seconds = seconds % SECONDS_IN_ONE_MIN;
          if (humanizedDurationString != "") humanizedDurationString += " ";
          if (parseInt(minString) == 1)
            humanizedDurationString += minString + " min";
          else humanizedDurationString += minString + " mins";
        }
        return humanizedDurationString;
      } else {
        return humanizedDurationString;
      }
    };
  });
})();
