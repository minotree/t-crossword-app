package com.tcrossword.app;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AdsConsentState")
public class AdsConsentState extends Plugin {
    @PluginMethod public void getConsentState(PluginCall call) {
        try {
            com.google.android.ump.ConsentInformation info = com.google.android.ump.UserMessagingPlatform.getConsentInformation(getContext());
            JSObject result = new JSObject();
            String status;
            switch (info.getConsentStatus()) {
                case com.google.android.ump.ConsentInformation.ConsentStatus.NOT_REQUIRED: status = "NOT_REQUIRED"; break;
                case com.google.android.ump.ConsentInformation.ConsentStatus.REQUIRED: status = "REQUIRED"; break;
                case com.google.android.ump.ConsentInformation.ConsentStatus.OBTAINED: status = "OBTAINED"; break;
                default: status = "UNKNOWN";
            }
            result.put("status", status);
            result.put("canRequestAds", info.canRequestAds());
            result.put("isConsentFormAvailable", info.isConsentFormAvailable());
            result.put("privacyOptionsRequirementStatus", info.getPrivacyOptionsRequirementStatus().name());
            android.util.Log.i("IdiomAdsConsent", result.toString());
            call.resolve(result);
        } catch (Exception error) { call.reject("Unable to read UMP consent state", error); }
    }
}
