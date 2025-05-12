import { useState } from 'react';
import { SafeAreaView, StyleSheet, View, Modal, TouchableOpacity, Text } from 'react-native';
import WebView from 'react-native-webview';
import queryString from 'query-string';
import paypalApi from './paypalApi';
import ButtonComp from './ButtonComp';

const PaymentScreen = () => {
    const [paypalUrl, setPaypalUrl] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [isLoading, setLoading] = useState(false);

    const onPressPaypal = async () => {
        setLoading(true);
        try {
            const token = await paypalApi.generateToken();
            const res = await paypalApi.createOrder(token);
            setAccessToken(token);
            setLoading(false);

            const approveLink = res?.links?.find(data => data?.rel === "approve");
            if (approveLink) setPaypalUrl(approveLink.href);
        } catch (error) {
            console.log("PayPal error:", error);
            setLoading(false);
        }
    };

    const onUrlChange = (webviewState) => {
        if (webviewState.url.includes('https://example.com/cancel')) {
            clearPaypalState();
            return;
        }

        if (webviewState.url.includes('https://example.com/return')) {
            const urlValues = queryString.parseUrl(webviewState.url);
            const { token } = urlValues.query;
            if (token) paymentSuccess(token);
        }
    };

    const paymentSuccess = async (id) => {
        try {
            const res = await paypalApi.capturePayment(id, accessToken);
            console.log("Payment captured:", res);
            alert("Payment successful!");
        } catch (error) {
            console.log("Payment capture error:", error);
        }
        clearPaypalState();
    };

    const clearPaypalState = () => {
        setPaypalUrl(null);
        setAccessToken(null);
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={{ padding: 16 }}>
                <ButtonComp
                    onPress={onPressPaypal}
                    btnStyle={{ backgroundColor: '#0f4fa3', marginVertical: 16 }}
                    text="Pay with PayPal"
                    isLoading={isLoading}
                />

                <Modal visible={!!paypalUrl}>
                    <TouchableOpacity onPress={clearPaypalState} style={{ margin: 24 }}>
                        <Text>Close</Text>
                    </TouchableOpacity>
                    <WebView
                        source={{ uri: paypalUrl }}
                        onNavigationStateChange={onUrlChange}
                    />
                </Modal>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

export default PaymentScreen;
