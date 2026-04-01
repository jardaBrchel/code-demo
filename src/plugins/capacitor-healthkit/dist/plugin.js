var capacitorCapacitorHealthkit = (function (exports, core) {
    'use strict';

    /**
     * Legacy simplified sample names for backward compatibility.
     * @deprecated Use actual HealthKit identifier strings instead (e.g., 'HKQuantityTypeIdentifierBodyMass', 'HKQuantityTypeIdentifierLeanBodyMass').
     * See https://developer.apple.com/documentation/healthkit/data-types for the full list of identifiers.
     *
     * These simplified names are maintained for backward compatibility but using actual HealthKit
     * identifiers provides access to all available data types.
     */
    exports.SampleNames = void 0;
    (function (SampleNames) {
        SampleNames["STEP_COUNT"] = "stepCount";
        SampleNames["FLIGHTS_CLIMBED"] = "flightsClimbed";
        SampleNames["APPLE_EXERCISE_TIME"] = "appleExerciseTime";
        SampleNames["ACTIVE_ENERGY_BURNED"] = "activeEnergyBurned";
        SampleNames["BASAL_ENERGY_BURNED"] = "basalEnergyBurned";
        SampleNames["DISTANCE_WALKING_RUNNING"] = "distanceWalkingRunning";
        SampleNames["DISTANCE_CYCLING"] = "distanceCycling";
        SampleNames["BLOOD_GLUCOSE"] = "bloodGlucose";
        SampleNames["SLEEP_ANALYSIS"] = "sleepAnalysis";
        SampleNames["WORKOUT_TYPE"] = "workoutType";
        SampleNames["WEIGHT"] = "weight";
        SampleNames["HEART_RATE"] = "heartRate";
        SampleNames["RESTING_HEART_RATE"] = "restingHeartRate";
        SampleNames["RESPIRATORY_RATE"] = "respiratoryRate";
        SampleNames["BODY_FAT"] = "bodyFat";
        SampleNames["OXYGEN_SATURATION"] = "oxygenSaturation";
        SampleNames["BASAL_BODY_TEMPERATURE"] = "basalBodyTemperature";
        SampleNames["BODY_TEMPERATURE"] = "bodyTemperature";
        SampleNames["BLOOD_PRESSURE_SYSTOLIC"] = "bloodPressureSystolic";
        SampleNames["BLOOD_PRESSURE_DIASTOLIC"] = "bloodPressureDiastolic";
    })(exports.SampleNames || (exports.SampleNames = {}));

    const CapacitorHealthkit = core.registerPlugin('CapacitorHealthkit', {
        web: () => Promise.resolve().then(function () { return web; }).then(m => new m.CapacitorHealthkitWeb()),
    });

    /* eslint-disable @typescript-eslint/no-unused-vars */
    class CapacitorHealthkitWeb extends core.WebPlugin {
        async requestAuthorization(_authOptions) {
            throw this.unimplemented('Not implemented on web.');
        }
        async queryHKitSampleType(_queryOptions) {
            throw this.unimplemented('Not implemented on web.');
        }
        async isAvailable() {
            throw this.unimplemented('Not implemented on web.');
        }
        async multipleQueryHKitSampleType(_queryOptions) {
            throw this.unimplemented('Not implemented on web.');
        }
        async isEditionAuthorized(_queryOptions) {
            throw this.unimplemented('Not implemented on web.');
        }
        async multipleIsEditionAuthorized() {
            throw this.unimplemented('Not implemented on web.');
        }
    }

    var web = /*#__PURE__*/Object.freeze({
        __proto__: null,
        CapacitorHealthkitWeb: CapacitorHealthkitWeb
    });

    exports.CapacitorHealthkit = CapacitorHealthkit;

    Object.defineProperty(exports, '__esModule', { value: true });

    return exports;

})({}, capacitorExports);
//# sourceMappingURL=plugin.js.map
