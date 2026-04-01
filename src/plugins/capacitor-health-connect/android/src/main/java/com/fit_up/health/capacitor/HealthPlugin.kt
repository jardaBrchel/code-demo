package com.fit_up.health.capacitor

import android.content.Intent
import android.net.Uri
import android.util.Log
import androidx.activity.result.ActivityResultCallback
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContract
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.aggregate.AggregateMetric
import androidx.health.connect.client.aggregate.AggregationResult
import androidx.health.connect.client.aggregate.AggregationResultGroupedByPeriod
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.BloodGlucoseRecord
import androidx.health.connect.client.records.BloodPressureRecord
import androidx.health.connect.client.records.BodyFatRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.records.ExerciseRouteResult
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.TotalCaloriesBurnedRecord
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.LocalDateTime
import java.time.Period
import java.time.ZoneId
import java.util.Optional
import java.util.concurrent.atomic.AtomicReference
import kotlin.jvm.optionals.getOrDefault

enum class CapHealthPermission {
    READ_STEPS, READ_WORKOUTS, READ_HEART_RATE, READ_ROUTE,
    READ_ACTIVE_CALORIES, READ_TOTAL_CALORIES, READ_DISTANCE, READ_BLOOD_GLUCOSE, READ_WEIGHT, READ_BODY_FAT, READ_RESTING_HEART_RATE, READ_BLOOD_PRESSURE;

    companion object {
        fun from(s: String): CapHealthPermission? =
            try { valueOf(s) } catch (e: Exception) { null }
    }
}

@CapacitorPlugin(
    name = "HealthPlugin",
    permissions = [
        Permission(
            alias = "READ_STEPS",
            strings = ["android.permission.health.READ_STEPS"]
        ),
        Permission(
            alias = "READ_WORKOUTS",
            strings = ["android.permission.health.READ_EXERCISE"]
        ),
        Permission(
            alias = "READ_DISTANCE",
            strings = ["android.permission.health.READ_DISTANCE"]
        ),
        Permission(
            alias = "READ_ACTIVE_CALORIES",
            strings = ["android.permission.health.READ_ACTIVE_CALORIES_BURNED"]
        ),
        Permission(
            alias = "READ_TOTAL_CALORIES",
            strings = ["android.permission.health.READ_TOTAL_CALORIES_BURNED"]
        ),
        Permission(
            alias = "READ_HEART_RATE",
            strings = ["android.permission.health.READ_HEART_RATE"]
        ),
        Permission(
            alias = "READ_ROUTE",
            strings = ["android.permission.health.READ_EXERCISE_ROUTE"]
        ),
        Permission(
            alias = "READ_BLOOD_GLUCOSE",
            strings = ["android.permission.health.READ_BLOOD_GLUCOSE"]
        ),
        Permission(
            alias = "READ_WEIGHT",
            strings = ["android.permission.health.READ_WEIGHT"]
        ),
        Permission(
            alias = "READ_BODY_FAT",
            strings = ["android.permission.health.READ_BODY_FAT_PERCENTAGE"]
        ),
        Permission(
            alias = "READ_RESTING_HEART_RATE",
            strings = ["android.permission.health.READ_RESTING_HEART_RATE"]
        ),
        Permission(
            alias = "READ_BLOOD_PRESSURE",
            strings = ["android.permission.health.READ_BLOOD_PRESSURE"]
        )
    ]
)
class HealthPlugin : Plugin() {

    private val tag = "CapHealth"

    // Use a nullable client guarded by a lock instead of lateinit to avoid uninitialized access.
    private var healthConnectClient: HealthConnectClient? = null
    private var available: Boolean = false
    private val clientLock = Any()

    private lateinit var permissionsLauncher: ActivityResultLauncher<Set<String>>

    /**
     * Bezpečný přístup ke klientovi – inicializuje ho, když je null.
     * Když se nepodaří vytvořit (např. HC není nainstalovaný), hodí výjimku.
     */
    private fun getHealthConnectClientOrThrow(): HealthConnectClient {
        synchronized(clientLock) {
            val existing = healthConnectClient
            if (existing != null) {
                return existing
            }
            return try {
                val created = HealthConnectClient.getOrCreate(context)
                healthConnectClient = created
                available = true
                created
            } catch (e: Exception) {
                Log.e(tag, "error initializing health connect client", e)
                available = false
                throw e
            }
        }
    }

    override fun load() {
        super.load()

        // Try to eagerly initialize the HealthConnectClient so that later calls don't hit lateinit errors.
        try {
            getHealthConnectClientOrThrow()
        } catch (e: Exception) {
            Log.w(tag, "HealthConnectClient not available during load: ${e.message}")
        }

        val contract: ActivityResultContract<Set<String>, Set<String>> =
            PermissionController.createRequestPermissionResultContract()

        val callback: ActivityResultCallback<Set<String>> = ActivityResultCallback { grantedPermissions ->
            val context = requestPermissionContext.get()
            if (context != null) {
                val result = grantedPermissionResult(context.requestedPermissions, grantedPermissions)
                context.pluginCal.resolve(result)
                requestPermissionContext.set(null)
            }
        }
        permissionsLauncher = activity.registerForActivityResult(contract, callback)
    }

    // Check if Google Health Connect is available. Must be called before anything else
    @PluginMethod
    fun isHealthAvailable(call: PluginCall) {
        try {
            getHealthConnectClientOrThrow()
        } catch (_: Exception) {
            // pokud to failne, available zůstane false
        }

        val result = JSObject()
        result.put("available", available)
        call.resolve(result)
    }

    private val permissionMapping = mapOf(
        CapHealthPermission.READ_WORKOUTS to "android.permission.health.READ_EXERCISE",
        CapHealthPermission.READ_ROUTE to "android.permission.health.READ_EXERCISE_ROUTE",
        CapHealthPermission.READ_HEART_RATE to "android.permission.health.READ_HEART_RATE",
        CapHealthPermission.READ_ACTIVE_CALORIES to "android.permission.health.READ_ACTIVE_CALORIES_BURNED",
        CapHealthPermission.READ_TOTAL_CALORIES to "android.permission.health.READ_TOTAL_CALORIES_BURNED",
        CapHealthPermission.READ_DISTANCE to "android.permission.health.READ_DISTANCE",
        CapHealthPermission.READ_STEPS to "android.permission.health.READ_STEPS",
        CapHealthPermission.READ_BLOOD_GLUCOSE to "android.permission.health.READ_BLOOD_GLUCOSE",
        CapHealthPermission.READ_WEIGHT to "android.permission.health.READ_WEIGHT",
        CapHealthPermission.READ_BODY_FAT to "android.permission.health.READ_BODY_FAT",
        CapHealthPermission.READ_RESTING_HEART_RATE to "android.permission.health.READ_RESTING_HEART_RATE",
        CapHealthPermission.READ_BLOOD_PRESSURE to "android.permission.health.READ_BLOOD_PRESSURE"
    )

    // Check if a set of permissions are granted
    @PluginMethod
    fun checkHealthPermissions(call: PluginCall) {
        val permissionsToCheck = call.getArray("permissions")
        if (permissionsToCheck == null) {
            call.reject("Must provide permissions to check")
            return
        }

        val permissions =
            permissionsToCheck.toList<String>().mapNotNull { CapHealthPermission.from(it) }.toSet()

        CoroutineScope(Dispatchers.IO).launch {
            try {
                val client = getHealthConnectClientOrThrow()
                val grantedPermissions = client.permissionController.getGrantedPermissions()
                val result = grantedPermissionResult(permissions, grantedPermissions)
                call.resolve(result)
            } catch (e: Exception) {
                call.reject("Checking permissions failed: ${e.message}")
            }
        }
    }

    private fun grantedPermissionResult(
        requestPermissions: Set<CapHealthPermission>,
        grantedPermissions: Set<String>
    ): JSObject {
        val readPermissions = JSObject()
        val grantedPermissionsWithoutPrefix = grantedPermissions.map { it.substringAfterLast('.') }
        for (permission in requestPermissions) {
            readPermissions.put(
                permission.name,
                grantedPermissionsWithoutPrefix.contains(
                    permissionMapping[permission]?.substringAfterLast('.')
                )
            )
        }

        val result = JSObject()
        result.put("permissions", readPermissions)
        return result
    }

    data class RequestPermissionContext(
        val requestedPermissions: Set<CapHealthPermission>,
        val pluginCal: PluginCall
    )

    private val requestPermissionContext = AtomicReference<RequestPermissionContext>()

    // Request a set of permissions from the user
    @PluginMethod
    fun requestHealthPermissions(call: PluginCall) {
        val permissionsToRequest = call.getArray("permissions")
        if (permissionsToRequest == null) {
            call.reject("Must provide permissions to request")
            return
        }

        val permissions =
            permissionsToRequest.toList<String>().mapNotNull { CapHealthPermission.from(it) }.toSet()
        val healthConnectPermissions = permissions.mapNotNull { permissionMapping[it] }.toSet()

        CoroutineScope(Dispatchers.Main).launch {
            try {
                requestPermissionContext.set(RequestPermissionContext(permissions, call))
                permissionsLauncher.launch(healthConnectPermissions)
            } catch (e: Exception) {
                call.reject("Permission request failed: ${e.message}")
                requestPermissionContext.set(null)
            }
        }
    }

    // Open Google Health Connect app settings
    @PluginMethod
    fun openHealthConnectSettings(call: PluginCall) {
        try {
            val intent = Intent().apply {
                action = HealthConnectClient.ACTION_HEALTH_CONNECT_SETTINGS
            }
            context.startActivity(intent)
            call.resolve()
        } catch (e: Exception) {
            call.reject(e.message)
        }
    }

    // Open the Google Play Store to install Health Connect
    @PluginMethod
    fun showHealthConnectInPlayStore(call: PluginCall) {
        val uri =
            Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata")
        val intent = Intent(Intent.ACTION_VIEW, uri)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        call.resolve()
    }

    private fun getMetricAndMapper(dataType: String): MetricAndMapper {
        return when (dataType) {
            "steps" -> metricAndMapper(
                "steps",
                CapHealthPermission.READ_STEPS,
                StepsRecord.COUNT_TOTAL
            ) { it?.toDouble() }

            "active-calories" -> metricAndMapper(
                "calories",
                CapHealthPermission.READ_ACTIVE_CALORIES,
                ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL
            ) { it?.inKilocalories }

            "total-calories" -> metricAndMapper(
                "calories",
                CapHealthPermission.READ_TOTAL_CALORIES,
                TotalCaloriesBurnedRecord.ENERGY_TOTAL
            ) { it?.inKilocalories }

            "distance" -> metricAndMapper(
                "distance",
                CapHealthPermission.READ_DISTANCE,
                DistanceRecord.DISTANCE_TOTAL
            ) { it?.inMeters }

            else -> throw RuntimeException("Unsupported dataType: $dataType")
        }
    }

    @PluginMethod
    fun queryAggregated(call: PluginCall) {
        try {
            val startDate = call.getString("startDate")
            val endDate = call.getString("endDate")
            val dataType = call.getString("dataType")
            val bucket = call.getString("bucket")

            if (startDate == null || endDate == null || dataType == null || bucket == null) {
                call.reject("Missing required parameters: startDate, endDate, dataType, or bucket")
                return
            }

            val startDateTime =
                Instant.parse(startDate).atZone(ZoneId.systemDefault()).toLocalDateTime()
            val endDateTime =
                Instant.parse(endDate).atZone(ZoneId.systemDefault()).toLocalDateTime()

            val metricAndMapper = getMetricAndMapper(dataType)

            val period = when (bucket) {
                "day" -> Period.ofDays(1)
                else -> throw RuntimeException("Unsupported bucket: $bucket")
            }

            CoroutineScope(Dispatchers.IO).launch {
                try {
                    val r = queryAggregatedMetric(
                        metricAndMapper,
                        TimeRangeFilter.between(startDateTime, endDateTime),
                        period
                    )

                    val aggregatedList = JSArray()
                    r.forEach { aggregatedList.put(it.toJs()) }

                    val finalResult = JSObject()
                    finalResult.put("aggregatedData", aggregatedList)
                    call.resolve(finalResult)
                } catch (e: Exception) {
                    call.reject("Error querying aggregated data: ${e.message}")
                }
            }
        } catch (e: Exception) {
            call.reject(e.message)
        }
    }

    private fun <M : Any> metricAndMapper(
        name: String,
        permission: CapHealthPermission,
        metric: AggregateMetric<M>,
        mapper: (M?) -> Double?
    ): MetricAndMapper {
        @Suppress("UNCHECKED_CAST")
        return MetricAndMapper(name, permission, metric, mapper as (Any?) -> Double?)
    }

    data class MetricAndMapper(
        val name: String,
        val permission: CapHealthPermission,
        val metric: AggregateMetric<Any>,
        val mapper: (Any?) -> Double?
    ) {
        fun getValue(a: AggregationResult): Double? = mapper(a[metric])
    }

    data class AggregatedSample(
        val startDate: LocalDateTime,
        val endDate: LocalDateTime,
        val value: Double?
    ) {
        fun toJs(): JSObject {
            val o = JSObject()
            o.put("startDate", startDate)
            o.put("endDate", endDate)
            o.put("value", value)
            return o
        }
    }

    private suspend fun queryAggregatedMetric(
        metricAndMapper: MetricAndMapper,
        timeRange: TimeRangeFilter,
        period: Period,
    ): List<AggregatedSample> {
        val client = getHealthConnectClientOrThrow()

        if (!hasPermission(metricAndMapper.permission)) {
            return emptyList()
        }

        val response: List<AggregationResultGroupedByPeriod> =
            client.aggregateGroupByPeriod(
                AggregateGroupByPeriodRequest(
                    metrics = setOf(metricAndMapper.metric),
                    timeRangeFilter = timeRange,
                    timeRangeSlicer = period
                )
            )

        return response.map {
            val mappedValue = metricAndMapper.getValue(it.result)
            AggregatedSample(it.startTime, it.endTime, mappedValue)
        }
    }

    private suspend fun hasPermission(p: CapHealthPermission): Boolean {
        val client = getHealthConnectClientOrThrow()
        return client.permissionController.getGrantedPermissions()
            .map { it.substringAfterLast('.') }
            .toSet()
            .contains(permissionMapping[p]?.substringAfterLast('.'))
    }

    @PluginMethod
    fun queryWorkouts(call: PluginCall) {
        val startDate = call.getString("startDate")
        val endDate = call.getString("endDate")
        val includeHeartRate: Boolean = call.getBoolean("includeHeartRate", false) == true
        val includeRoute: Boolean = call.getBoolean("includeRoute", false) == true
        val includeSteps: Boolean = call.getBoolean("includeSteps", false) == true

        if (startDate == null || endDate == null) {
            call.reject("Missing required parameters: startDate or endDate")
            return
        }

        val startDateTime =
            Instant.parse(startDate).atZone(ZoneId.systemDefault()).toLocalDateTime()
        val endDateTime =
            Instant.parse(endDate).atZone(ZoneId.systemDefault()).toLocalDateTime()

        val timeRange = TimeRangeFilter.between(startDateTime, endDateTime)
        val request =
            ReadRecordsRequest(ExerciseSessionRecord::class, timeRange, emptySet(), true, 1000)

        CoroutineScope(Dispatchers.IO).launch {
            try {
                val client = getHealthConnectClientOrThrow()

                // Check if READ_WORKOUTS permission is granted
                if (!hasPermission(CapHealthPermission.READ_WORKOUTS)) {
                    val result = JSObject()
                    result.put("workouts", JSArray())
                    call.resolve(result)
                    return@launch
                }

                // Query workouts (exercise sessions)
                val response = client.readRecords(request)

                val workoutsArray = JSArray()

                for (workout in response.records) {
                    val workoutObject = JSObject()
                    workoutObject.put("id", workout.metadata.id)
                    workoutObject.put(
                        "sourceName",
                        Optional.ofNullable(workout.metadata.device?.model).getOrDefault("")
                    )
                    workoutObject.put("sourceBundleId", workout.metadata.dataOrigin.packageName)
                    workoutObject.put("startDate", workout.startTime.toString())
                    workoutObject.put("endDate", workout.endTime.toString())
                    workoutObject.put(
                        "workoutType",
                        exerciseTypeMapping.getOrDefault(workout.exerciseType, "OTHER")
                    )
                    workoutObject.put("title", workout.title)
                    val duration = if (workout.segments.isEmpty()) {
                        workout.endTime.epochSecond - workout.startTime.epochSecond
                    } else {
                        workout.segments
                            .map { it.endTime.epochSecond - it.startTime.epochSecond }
                            .stream().mapToLong { it }.sum()
                    }
                    workoutObject.put("duration", duration)

                    if (includeSteps) {
                        addWorkoutMetric(workout, workoutObject, getMetricAndMapper("steps"))
                    }

                    val readTotalCaloriesResult =
                        addWorkoutMetric(workout, workoutObject, getMetricAndMapper("total-calories"))
                    if (!readTotalCaloriesResult) {
                        addWorkoutMetric(workout, workoutObject, getMetricAndMapper("active-calories"))
                    }

                    addWorkoutMetric(workout, workoutObject, getMetricAndMapper("distance"))

                    if (includeHeartRate && hasPermission(CapHealthPermission.READ_HEART_RATE)) {
                        val heartRates =
                            queryHeartRateForWorkout(workout.startTime, workout.endTime)
                        workoutObject.put("heartRate", heartRates)
                    }

                    if (includeRoute && workout.exerciseRouteResult is ExerciseRouteResult.Data) {
                        val route =
                            queryRouteForWorkout(workout.exerciseRouteResult as ExerciseRouteResult.Data)
                        workoutObject.put("route", route)
                    }

                    workoutsArray.put(workoutObject)
                }

                val result = JSObject()
                result.put("workouts", workoutsArray)
                call.resolve(result)
            } catch (e: Exception) {
                call.reject("Error querying workouts: ${e.message}")
            }
        }
    }

    private suspend fun addWorkoutMetric(
        workout: ExerciseSessionRecord,
        jsWorkout: JSObject,
        metricAndMapper: MetricAndMapper,
    ): Boolean {
        if (!hasPermission(metricAndMapper.permission)) return false

        return try {
            val client = getHealthConnectClientOrThrow()
            val request = AggregateRequest(
                setOf(metricAndMapper.metric),
                TimeRangeFilter.between(workout.startTime, workout.endTime),
                emptySet()
            )
            val aggregation = client.aggregate(request)
            val value = metricAndMapper.getValue(aggregation)
            if (value != null) {
                jsWorkout.put(metricAndMapper.name, value)
                true
            } else {
                false
            }
        } catch (e: Exception) {
            Log.e(tag, "Error in addWorkoutMetric", e)
            false
        }
    }

    private suspend fun queryHeartRateForWorkout(
        startTime: Instant,
        endTime: Instant
    ): JSArray {
        val client = getHealthConnectClientOrThrow()
        val request =
            ReadRecordsRequest(HeartRateRecord::class, TimeRangeFilter.between(startTime, endTime))
        val heartRateRecords = client.readRecords(request)

        val heartRateArray = JSArray()
        val samples = heartRateRecords.records.flatMap { it.samples }
        for (sample in samples) {
            val heartRateObject = JSObject()
            heartRateObject.put("timestamp", sample.time.toString())
            heartRateObject.put("bpm", sample.beatsPerMinute)
            heartRateArray.put(heartRateObject)
        }
        return heartRateArray
    }

    private fun queryRouteForWorkout(routeResult: ExerciseRouteResult.Data): JSArray {
        val routeArray = JSArray()
        for (record in routeResult.exerciseRoute.route) {
            val routeObject = JSObject()
            routeObject.put("timestamp", record.time.toString())
            routeObject.put("lat", record.latitude)
            routeObject.put("lng", record.longitude)
            routeObject.put("alt", record.altitude)
            routeArray.put(routeObject)
        }
        return routeArray
    }

    @PluginMethod
    fun queryMarker(call: PluginCall) {
        val startDate = call.getString("startDate")
        val endDate = call.getString("endDate")
        val marker = call.getString("marker")

        if (startDate == null || endDate == null || marker == null) {
            call.reject("Missing required parameters: startDate, endDate, or marker")
            return
        }

        val startDateTime =
            Instant.parse(startDate).atZone(ZoneId.systemDefault()).toLocalDateTime()
        val endDateTime =
            Instant.parse(endDate).atZone(ZoneId.systemDefault()).toLocalDateTime()

        CoroutineScope(Dispatchers.IO).launch {
            try {
                when (marker) {
                    "READ_BLOOD_GLUCOSE" -> {
                        val result = queryBloodGlucose(startDateTime, endDateTime)
                        call.resolve(result)
                    }
                    "READ_WEIGHT" -> {
                        val result = queryWeight(startDateTime, endDateTime)
                        call.resolve(result)
                    }
                    "READ_BODY_FAT" -> {
                        val result = queryBodyFat(startDateTime, endDateTime)
                        call.resolve(result)
                    }
                    "READ_RESTING_HEART_RATE" -> {
                        val result = queryRestingHeartRate(startDateTime, endDateTime)
                        call.resolve(result)
                    }
                    "READ_BLOOD_PRESSURE" -> {
                        val result = queryBloodPressure(startDateTime, endDateTime)
                        call.resolve(result)
                    }
                    else -> {
                        call.reject("Unsupported marker: $marker")
                    }
                }
            } catch (e: Exception) {
                call.reject("Error querying marker data: ${e.message}")
            }
        }
    }

    private suspend fun queryBloodGlucose(
        startDateTime: LocalDateTime,
        endDateTime: LocalDateTime
    ): JSObject {
        val client = getHealthConnectClientOrThrow()

        // Check if READ_BLOOD_GLUCOSE permission is granted
        if (!hasPermission(CapHealthPermission.READ_BLOOD_GLUCOSE)) {
            val result = JSObject()
            result.put("data", JSArray())
            return result
        }

        val timeRange = TimeRangeFilter.between(startDateTime, endDateTime)
        val request = ReadRecordsRequest(
            BloodGlucoseRecord::class, 
            timeRange,
            emptySet(),
            true,
            5000
        )

        val response = client.readRecords(request)
        val dataArray = JSArray()

        for (record in response.records) {
            val recordObject = JSObject()
            recordObject.put("id", record.metadata.id)
            recordObject.put("sourceName", record.metadata.device?.model ?: "")
            recordObject.put("sourceBundleId", record.metadata.dataOrigin.packageName)
            recordObject.put("timestamp", record.time.toString())
            recordObject.put("value", record.level.inMillimolesPerLiter)
            recordObject.put("unit", "mmol/L")
            
            // Include specimen source if available
            record.specimenSource?.let { 
                recordObject.put("specimenSource", it)
            }
            
            // Include meal type if available
            record.mealType?.let {
                recordObject.put("mealType", it)
            }
            
            // Include relation to meal if available
            record.relationToMeal?.let {
                recordObject.put("relationToMeal", it)
            }

            dataArray.put(recordObject)
        }

        val result = JSObject()
        result.put("data", dataArray)
        return result
    }

    private suspend fun queryWeight(
        startDateTime: LocalDateTime,
        endDateTime: LocalDateTime
    ): JSObject {
        val client = getHealthConnectClientOrThrow()

        // Check if READ_WEIGHT permission is granted
        if (!hasPermission(CapHealthPermission.READ_WEIGHT)) {
            val result = JSObject()
            result.put("data", JSArray())
            return result
        }

        val timeRange = TimeRangeFilter.between(startDateTime, endDateTime)
        val request = ReadRecordsRequest(
            WeightRecord::class,
            timeRange,
            emptySet(),
            true,
            5000
        )

        val response = client.readRecords(request)
        val dataArray = JSArray()

        for (record in response.records) {
            val recordObject = JSObject()
            recordObject.put("id", record.metadata.id)
            recordObject.put("sourceName", record.metadata.device?.model ?: "")
            recordObject.put("sourceBundleId", record.metadata.dataOrigin.packageName)
            recordObject.put("timestamp", record.time.toString())
            recordObject.put("value", record.weight.inKilograms)
            recordObject.put("unit", "kg")

            dataArray.put(recordObject)
        }

        val result = JSObject()
        result.put("data", dataArray)
        return result
    }

    private suspend fun queryBodyFat(
        startDateTime: LocalDateTime,
        endDateTime: LocalDateTime
    ): JSObject {
        val client = getHealthConnectClientOrThrow()

        // Check if READ_BODY_FAT permission is granted
        if (!hasPermission(CapHealthPermission.READ_BODY_FAT)) {
            val result = JSObject()
            result.put("data", JSArray())
            return result
        }

        val timeRange = TimeRangeFilter.between(startDateTime, endDateTime)
        val request = ReadRecordsRequest(
            BodyFatRecord::class,
            timeRange,
            emptySet(),
            true,
            5000
        )

        val response = client.readRecords(request)
        val dataArray = JSArray()

        for (record in response.records) {
            val recordObject = JSObject()
            recordObject.put("id", record.metadata.id)
            recordObject.put("sourceName", record.metadata.device?.model ?: "")
            recordObject.put("sourceBundleId", record.metadata.dataOrigin.packageName)
            recordObject.put("timestamp", record.time.toString())
            recordObject.put("value", record.percentage.value)
            recordObject.put("unit", "%")

            dataArray.put(recordObject)
        }

        val result = JSObject()
        result.put("data", dataArray)
        return result
    }

    private suspend fun queryRestingHeartRate(
        startDateTime: LocalDateTime,
        endDateTime: LocalDateTime
    ): JSObject {
        val client = getHealthConnectClientOrThrow()

        // Check if READ_RESTING_HEART_RATE permission is granted
        if (!hasPermission(CapHealthPermission.READ_RESTING_HEART_RATE)) {
            val result = JSObject()
            result.put("data", JSArray())
            return result
        }

        val timeRange = TimeRangeFilter.between(startDateTime, endDateTime)
        val request = ReadRecordsRequest(
            RestingHeartRateRecord::class,
            timeRange,
            emptySet(),
            true,
            5000
        )

        val response = client.readRecords(request)
        val dataArray = JSArray()

        for (record in response.records) {
            val recordObject = JSObject()
            recordObject.put("id", record.metadata.id)
            recordObject.put("sourceName", record.metadata.device?.model ?: "")
            recordObject.put("sourceBundleId", record.metadata.dataOrigin.packageName)
            recordObject.put("timestamp", record.time.toString())
            recordObject.put("value", record.beatsPerMinute)
            recordObject.put("unit", "bpm")

            dataArray.put(recordObject)
        }

        val result = JSObject()
        result.put("data", dataArray)
        return result
    }

    private suspend fun queryBloodPressure(
        startDateTime: LocalDateTime,
        endDateTime: LocalDateTime
    ): JSObject {
        val client = getHealthConnectClientOrThrow()

        // Check if READ_BLOOD_PRESSURE permission is granted
        if (!hasPermission(CapHealthPermission.READ_BLOOD_PRESSURE)) {
            val result = JSObject()
            result.put("data", JSArray())
            return result
        }

        val timeRange = TimeRangeFilter.between(startDateTime, endDateTime)
        val request = ReadRecordsRequest(
            BloodPressureRecord::class,
            timeRange,
            emptySet(),
            true,
            5000
        )

        val response = client.readRecords(request)
        val dataArray = JSArray()

        for (record in response.records) {
            val recordObject = JSObject()
            recordObject.put("id", record.metadata.id)
            recordObject.put("sourceName", record.metadata.device?.model ?: "")
            recordObject.put("sourceBundleId", record.metadata.dataOrigin.packageName)
            recordObject.put("timestamp", record.time.toString())
            recordObject.put("systolic", record.systolic.inMillimetersOfMercury)
            recordObject.put("diastolic", record.diastolic.inMillimetersOfMercury)
            recordObject.put("unit", "mmHg")
            
            // Include body position if available
            record.bodyPosition?.let {
                recordObject.put("bodyPosition", it)
            }
            
            // Include measurement location if available
            record.measurementLocation?.let {
                recordObject.put("measurementLocation", it)
            }

            dataArray.put(recordObject)
        }

        val result = JSObject()
        result.put("data", dataArray)
        return result
    }

    private val exerciseTypeMapping = mapOf(
        0 to "OTHER",
        2 to "BADMINTON",
        4 to "BASEBALL",
        5 to "BASKETBALL",
        8 to "BIKING",
        9 to "BIKING_STATIONARY",
        10 to "BOOT_CAMP",
        11 to "BOXING",
        13 to "CALISTHENICS",
        14 to "CRICKET",
        16 to "DANCING",
        25 to "ELLIPTICAL",
        26 to "EXERCISE_CLASS",
        27 to "FENCING",
        28 to "FOOTBALL_AMERICAN",
        29 to "FOOTBALL_AUSTRALIAN",
        31 to "FRISBEE_DISC",
        32 to "GOLF",
        33 to "GUIDED_BREATHING",
        34 to "GYMNASTICS",
        35 to "HANDBALL",
        36 to "HIGH_INTENSITY_INTERVAL_TRAINING",
        37 to "HIKING",
        38 to "ICE_HOCKEY",
        39 to "ICE_SKATING",
        44 to "MARTIAL_ARTS",
        46 to "PADDLING",
        47 to "PARAGLIDING",
        48 to "PILATES",
        50 to "RACQUETBALL",
        51 to "ROCK_CLIMBING",
        52 to "ROLLER_HOCKEY",
        53 to "ROWING",
        54 to "ROWING_MACHINE",
        55 to "RUGBY",
        56 to "RUNNING",
        57 to "RUNNING_TREADMILL",
        58 to "SAILING",
        59 to "SCUBA_DIVING",
        60 to "SKATING",
        61 to "SKIING",
        62 to "SNOWBOARDING",
        63 to "SNOWSHOEING",
        64 to "SOCCER",
        65 to "SOFTBALL",
        66 to "SQUASH",
        68 to "STAIR_CLIMBING",
        69 to "STAIR_CLIMBING_MACHINE",
        70 to "STRENGTH_TRAINING",
        71 to "STRETCHING",
        72 to "SURFING",
        73 to "SWIMMING_OPEN_WATER",
        74 to "SWIMMING_POOL",
        75 to "TABLE_TENNIS",
        76 to "TENNIS",
        78 to "VOLLEYBALL",
        79 to "WALKING",
        80 to "WATER_POLO",
        81 to "WEIGHTLIFTING",
        82 to "WHEELCHAIR",
        83 to "YOGA"
    )
}
