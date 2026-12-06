package com.tcrossword.app;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(AdsConsentState.class);
        super.onCreate(savedInstanceState);
    }
}
