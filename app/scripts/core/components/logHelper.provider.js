(function () {
    "use strict";

    angular.module("core").provider("logHelper", logHelperProvider);

    logHelperProvider.$inject = [];

    function logHelperProvider() {
        this.$get = logHelper;

        logHelper.$inject = ["$http"];

        function logHelper($http) {
            var service = {
                logErrorToConsole: logErrorToConsole,
                logErrorToBackend: logErrorToBackend
            };

            /* ======================================== Var ==================================================== */
            // Rate limiter configuration
            var rateLimiter = {
                maxRequests: 50,        // Maximum requests allowed in the time window
                windowMs: 60000,        // Time window in milliseconds (1 minute)
                requests: [],           // Timestamps of recent requests
                isLimited: false        // Flag to track if currently rate limited
            };

            /* ======================================== Public Methods ========================================= */
            function logErrorToConsole(msg, location, param, requestUrl, stack) {
                if (msg != "Message:" || stack != "No stack")
                    console.error(msg, location, param, requestUrl, stack);
            }

            /**
             * @description Send error details to the backend API endpoint
             * @param {string} message - Error message or description
             * @param {string} currentUrl - Current browser URL where error occurred
             * @param {Object} requestParams - Request parameters object (can be empty {})
             * @param {string} requestUrl - API request URL that failed (can be empty "")
             * @param {string} fileName - Source file where error occurred (optional)
             * @param {number} lineNumber - Line number where error occurred (optional)
             */
            function logErrorToBackend(message, currentUrl, requestParams, requestUrl, fileName, lineNumber) {
                // Check rate limit before sending
                if (!canSendRequest()) {
                    console.warn("[logHelper] Rate limit exceeded, skipping error log");
                    return;
                }

                // Construct payload with required fields
                var payload = {
                    message: message || "Unknown error",
                    current_url: currentUrl || window.location.href,
                    request_params: safeSerializeParams(requestParams),
                    request_url: requestUrl || "",
                    file_name: fileName || "",
                    line_number: lineNumber || 0
                };

                // Build the API endpoint URL
                var baseUrl = "";
                if (typeof SDMS !== "undefined" && SDMS.apiBaseUrl) {
                    baseUrl = SDMS.apiBaseUrl;
                }
                var endpoint = baseUrl + "/api/v1/log_error";

                // Record this request for rate limiting
                recordRequest();

                // Make async POST request (non-blocking)
                $http({
                    method: "POST",
                    url: endpoint,
                    data: payload,
                    headers: {
                        "Content-Type": "application/json"
                    },
                    timeout: 10000 // 10 second timeout
                }).then(function () {
                    // Success - no action needed
                }).catch(function (error) {
                    // Handle API failure gracefully - log to console without throwing
                    console.warn(
                        "[logHelper] Failed to send error to backend:",
                        error && error.status ? "Status: " + error.status : "Unknown error"
                    );
                });
            }

            /* ======================================== Private Methods ======================================== */

            /**
             * @description Check if a request can be sent based on rate limiting
             * @returns {boolean} True if request is allowed, false if rate limited
             */
            function canSendRequest() {
                var now = Date.now();
                // Remove expired timestamps outside the time window
                rateLimiter.requests = rateLimiter.requests.filter(function (timestamp) {
                    return now - timestamp < rateLimiter.windowMs;
                });
                // Check if under the limit
                return rateLimiter.requests.length < rateLimiter.maxRequests;
            }

            /**
             * @description Record a request timestamp for rate limiting
             */
            function recordRequest() {
                rateLimiter.requests.push(Date.now());
            }

            /**
             * @description Safely serialize request parameters, handling circular references
             * @param {Object} params - Parameters object to serialize
             * @returns {Object} Safe parameters object
             */
            function safeSerializeParams(params) {
                if (!params || typeof params !== "object") {
                    return {};
                }

                try {
                    // Test if params can be serialized (catches circular references)
                    JSON.stringify(params);
                    return params;
                } catch (e) {
                    // If serialization fails, return a safe representation
                    return { error: "Unable to serialize parameters" };
                }
            }

            return service;
        }
    }
})();
