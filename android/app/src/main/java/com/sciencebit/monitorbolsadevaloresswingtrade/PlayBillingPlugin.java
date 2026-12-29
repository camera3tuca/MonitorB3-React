package com.sciencebit.monitorbolsadevaloresswingtrade;

import android.app.Activity;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryProductDetailsResult;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@CapacitorPlugin(name = "PlayBilling")
public class PlayBillingPlugin extends Plugin implements PurchasesUpdatedListener {

    private static final String LIFETIME_PRODUCT_ID = "monitor_b3_pro_vitalicio";

    private static final Set<String> ALLOWED_INAPP = Collections.unmodifiableSet(
        new HashSet<>(Collections.singletonList(LIFETIME_PRODUCT_ID))
    );

    private BillingClient billingClient;
    private final Map<String, ProductDetails> cachedProductDetails = new HashMap<>();
    private PluginCall pendingPurchaseCall;

    @Override
    public void load() {
        super.load();
        initBillingClient();
    }

    private void initBillingClient() {
        if (billingClient != null) {
            return;
        }
        PendingPurchasesParams pendingPurchasesParams = PendingPurchasesParams.newBuilder()
            .enableOneTimeProducts()
            .build();

        billingClient = BillingClient.newBuilder(getContext())
            .setListener(this)
            .enablePendingPurchases(pendingPurchasesParams)
            .enableAutoServiceReconnection()
            .build();
    }

    private void ensureConnected(@NonNull Runnable onReady, @NonNull PluginCall callForError) {
        initBillingClient();
        if (billingClient.isReady()) {
            onReady.run();
            return;
        }
        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult billingResult) {
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    onReady.run();
                } else {
                    callForError.reject(
                        "Google Play Billing indisponível: " + billingResult.getDebugMessage(),
                        String.valueOf(billingResult.getResponseCode())
                    );
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                // Auto reconnection enabled on BillingClient 8.0+
            }
        });
    }

    @Nullable
    private ProductDetails.OneTimePurchaseOfferDetails resolveOneTimeOffer(@NonNull ProductDetails details) {
        List<ProductDetails.OneTimePurchaseOfferDetails> offerList = details.getOneTimePurchaseOfferDetailsList();
        if (offerList != null && !offerList.isEmpty()) {
            return offerList.get(0);
        }
        return details.getOneTimePurchaseOfferDetails();
    }

    @PluginMethod
    public void getProducts(PluginCall call) {
        ensureConnected(() -> {
            QueryProductDetailsParams inappParams = QueryProductDetailsParams.newBuilder()
                .setProductList(Collections.singletonList(
                    QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(LIFETIME_PRODUCT_ID)
                        .setProductType(BillingClient.ProductType.INAPP)
                        .build()
                ))
                .build();

            billingClient.queryProductDetailsAsync(inappParams, (BillingResult billingResult, QueryProductDetailsResult queryResult) -> {
                JSObject result = new JSObject();
                JSArray productsArray = new JSArray();
                List<ProductDetails> productDetailsList = queryResult != null ? queryResult.getProductDetailsList() : null;
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK && productDetailsList != null) {
                    for (ProductDetails details : productDetailsList) {
                        cachedProductDetails.put(details.getProductId(), details);
                        ProductDetails.OneTimePurchaseOfferDetails oneTime = resolveOneTimeOffer(details);
                        JSObject item = new JSObject();
                        item.put("productId", details.getProductId());
                        item.put("productType", "inapp");
                        item.put("title", details.getTitle());
                        item.put("description", details.getDescription());
                        if (oneTime != null) {
                            item.put("formattedPrice", oneTime.getFormattedPrice());
                        }
                        productsArray.put(item);
                    }
                }
                result.put("products", productsArray);
                call.resolve(result);
            });
        }, call);
    }

    @PluginMethod
    public void purchase(PluginCall call) {
        String productId = call.getString("productId", LIFETIME_PRODUCT_ID);
        String productType = call.getString("productType", "inapp");

        if (productId == null || productId.trim().isEmpty()) {
            call.reject("productId obrigatório.");
            return;
        }

        if (!"inapp".equals(productType) || !ALLOWED_INAPP.contains(productId)) {
            call.reject("Produto inválido ou não permitido.");
            return;
        }

        if (pendingPurchaseCall != null) {
            call.reject("Já existe uma compra em andamento.");
            return;
        }

        ensureConnected(() -> {
            QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                .setProductList(Collections.singletonList(
                    QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(productId)
                        .setProductType(BillingClient.ProductType.INAPP)
                        .build()
                ))
                .build();

            billingClient.queryProductDetailsAsync(params, (BillingResult billingResult, QueryProductDetailsResult queryResult) -> {
                List<ProductDetails> productDetailsList = queryResult != null ? queryResult.getProductDetailsList() : null;
                if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK
                    || productDetailsList == null
                    || productDetailsList.isEmpty()) {
                    call.reject(
                        "Produto único ainda não publicado ou indisponível no Google Play.",
                        "PRODUCT_NOT_FOUND"
                    );
                    return;
                }

                ProductDetails details = productDetailsList.get(0);
                cachedProductDetails.put(details.getProductId(), details);

                BillingFlowParams.ProductDetailsParams.Builder productBuilder =
                    BillingFlowParams.ProductDetailsParams.newBuilder()
                        .setProductDetails(details);

                ProductDetails.OneTimePurchaseOfferDetails oneTime = resolveOneTimeOffer(details);
                if (oneTime != null && oneTime.getOfferToken() != null && !oneTime.getOfferToken().isEmpty()) {
                    productBuilder.setOfferToken(oneTime.getOfferToken());
                }

                Activity activity = getActivity();
                if (activity == null) {
                    call.reject("Activity indisponível para abrir o checkout.");
                    return;
                }

                BillingFlowParams flowParams = BillingFlowParams.newBuilder()
                    .setProductDetailsParamsList(Collections.singletonList(productBuilder.build()))
                    .build();

                pendingPurchaseCall = call;
                activity.runOnUiThread(() -> {
                    BillingResult launchResult = billingClient.launchBillingFlow(activity, flowParams);
                    if (launchResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                        PluginCall failedCall = pendingPurchaseCall;
                        pendingPurchaseCall = null;
                        if (failedCall != null) {
                            failedCall.reject(
                                "Não foi possível abrir o Google Play: " + launchResult.getDebugMessage(),
                                String.valueOf(launchResult.getResponseCode())
                            );
                        }
                    }
                });
            });
        }, call);
    }

    @PluginMethod
    public void restorePurchases(PluginCall call) {
        ensureConnected(() -> {
            List<String> activeProducts = Collections.synchronizedList(new ArrayList<>());
            queryActiveByType(BillingClient.ProductType.INAPP, activeProducts, () -> {
                JSObject result = new JSObject();
                result.put("isPro", !activeProducts.isEmpty());
                JSArray arr = new JSArray();
                for (String p : activeProducts) {
                    arr.put(p);
                }
                result.put("activeProducts", arr);
                call.resolve(result);
            });
        }, call);
    }

    private void queryActiveByType(String productType, List<String> activeProducts, Runnable onComplete) {
        QueryPurchasesParams params = QueryPurchasesParams.newBuilder()
            .setProductType(productType)
            .build();

        billingClient.queryPurchasesAsync(params, (billingResult, purchases) -> {
            if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK && purchases != null) {
                for (Purchase purchase : purchases) {
                    if (purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                        for (String pid : purchase.getProducts()) {
                            if (ALLOWED_INAPP.contains(pid)) {
                                activeProducts.add(pid);
                                acknowledgeIfNeeded(purchase, null);
                            }
                        }
                    }
                }
            }
            onComplete.run();
        });
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult billingResult, @Nullable List<Purchase> purchases) {
        PluginCall activeCall = pendingPurchaseCall;
        pendingPurchaseCall = null;

        int code = billingResult.getResponseCode();
        if (code == BillingClient.BillingResponseCode.OK && purchases != null) {
            for (Purchase purchase : purchases) {
                if (purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                    boolean validProduct = false;
                    for (String pid : purchase.getProducts()) {
                        if (ALLOWED_INAPP.contains(pid)) {
                            validProduct = true;
                            break;
                        }
                    }
                    if (!validProduct) {
                        continue;
                    }
                    acknowledgeIfNeeded(purchase, () -> {
                        JSObject eventData = new JSObject();
                        eventData.put("isPro", true);
                        eventData.put("purchaseState", "PURCHASED");
                        eventData.put("products", new JSArray(purchase.getProducts()));
                        notifyListeners("purchaseUpdated", eventData);

                        if (activeCall != null) {
                            activeCall.resolve(eventData);
                        }
                    });
                    return;
                } else if (purchase.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                    if (activeCall != null) {
                        JSObject pendingResult = new JSObject();
                        pendingResult.put("isPro", false);
                        pendingResult.put("purchaseState", "PENDING");
                        activeCall.resolve(pendingResult);
                    }
                    return;
                }
            }
            if (activeCall != null) {
                activeCall.reject("Nenhuma compra confirmada.", "NO_PURCHASE");
            }
        } else if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            if (activeCall != null) {
                activeCall.reject("Compra cancelada pelo usuário.", "USER_CANCELED");
            }
        } else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            if (activeCall != null) {
                JSObject ownedResult = new JSObject();
                ownedResult.put("isPro", true);
                ownedResult.put("purchaseState", "ALREADY_OWNED");
                activeCall.resolve(ownedResult);
            }
        } else {
            if (activeCall != null) {
                activeCall.reject(
                    "Erro no Google Play Billing: " + billingResult.getDebugMessage(),
                    String.valueOf(code)
                );
            }
        }
    }

    private void acknowledgeIfNeeded(@NonNull Purchase purchase, @Nullable Runnable onAcknowledged) {
        if (purchase.isAcknowledged()) {
            if (onAcknowledged != null) {
                onAcknowledged.run();
            }
            return;
        }
        AcknowledgePurchaseParams ackParams = AcknowledgePurchaseParams.newBuilder()
            .setPurchaseToken(purchase.getPurchaseToken())
            .build();
        billingClient.acknowledgePurchase(ackParams, ackResult -> {
            if (onAcknowledged != null) {
                onAcknowledged.run();
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        super.handleOnDestroy();
        if (billingClient != null) {
            billingClient.endConnection();
            billingClient = null;
        }
    }
}
