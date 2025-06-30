<FloatingBackgroundCard customStyles={HomeStyles.customStyles}>
    {(props.userData?.clinicResponseList?.length > 0 &&
        selectedClinicId != 0) ||
        (props.userData?.clinicResponseList?.length > 0 &&
            selectedClinicId == 0 &&
            props.isVerified == 1) ||
        (selectedClinicId == 0 && props.isVerified == 1) ? (
        <View>
            <View style={HomeStyles.dashboardtextContainer}>
                <Text style={HomeStyles.dashboardtext}>
                    {t('Dashboard')}
                </Text>
            </View>
            <View style={HomeStyles.dashboardItemContainer}>
                <View style={HomeStyles.dashboardBox}>
                    <View style={HomeStyles.dashboardBoxTitleContainer}>
                        <View style={HomeStyles.dashboardBoxIconContainer}>
                            <Image
                                source={Images.icon_firstAddBox}
                                style={HomeStyles.firstAddBoxIcon}
                            />
                        </View>
                        <Text style={HomeStyles.boxHeadingText}>
                            {t('Consultations')}
                        </Text>
                    </View>

                    <View style={HomeStyles.dashboardUnderBox}>
                        <View
                            style={[
                                HomeStyles.totalArea,
                                { borderRightWidth: 0.5, width: '40%' },
                            ]}>
                            <Text style={HomeStyles.totalText}>{t('Total')}</Text>
                            <Text style={HomeStyles.totalValue}>
                                {props?.countObject?.total || 0}
                            </Text>
                        </View>
                        <View
                            style={[
                                HomeStyles.totalArea,
                                { borderLeftWidth: 0.5, width: '60%' },
                            ]}>
                            <Text style={HomeStyles.totalText}>
                                {t('Completed')}
                            </Text>
                            <Text style={HomeStyles.totalValue}>
                                {props?.countObject?.completed || 0}
                            </Text>
                        </View>
                    </View>

                    <CustomButton
                        title={t('ViewMore')}
                        width="100%"
                        height={'15%'}
                        textStyle={HomeStyles.buttonTextStyle}
                        type={'home'}
                        onPress={() => {
                            props.navigation.navigate('MyAppointment');
                        }}
                    />
                </View>
                <View style={HomeStyles.dashboardBox}>
                    <View style={HomeStyles.dashboardBoxTitleContainer}>
                        <View style={HomeStyles.dashboardBoxIconContainer}>
                            <Image
                                source={Images.icon_chat2}
                                style={HomeStyles.firstAddBoxIcon}
                            />
                        </View>
                        <Text style={HomeStyles.boxHeadingText}>
                            {t('Chat')}
                        </Text>
                    </View>

                    <View style={HomeStyles.dashboardUnderBox}>
                        <View
                            style={[
                                HomeStyles.totalArea,
                                { borderRightWidth: 0.5, width: '40%' },
                            ]}>
                            <Text style={HomeStyles.totalText}>{t('Total')}</Text>
                            <Text style={HomeStyles.totalValue}>0</Text>
                        </View>
                        <View
                            style={[
                                HomeStyles.totalArea,
                                { borderLeftWidth: 0.5, width: '60%' },
                            ]}>
                            <Text style={HomeStyles.totalText}>{t('New')}</Text>
                            <Text style={HomeStyles.totalValue}>0</Text>
                        </View>
                    </View>

                    <CustomButton
                        title={t('ViewMore')}
                        width="100%"
                        height={'15%'}
                        textStyle={HomeStyles.buttonTextStyle}
                        type={'home'}
                        onPress={() => {
                            props.navigation.navigate('ChatCallHistoryScreen');
                        }}
                    />
                </View>
            </View>
        </View>
    ) : props.isVerified == 5 &&
        !props.individual &&
        selectedClinicId == 0 ? (
        <View style={HomeStyles.card}>
            <Image
                source={Images.documents}
                style={HomeStyles.cardImage}
            />
            <Text style={HomeStyles.text}>
                {t('IndividualProfileUnderReview')}
            </Text>
        </View>
    ) : selectedClinicId == 0 &&
        props.isVerified != 1 &&
        props?.userId &&
        props.isVerified != 4 &&
        !props.individual &&
        !props.userData?.clinic ? (
        <View style={HomeStyles.card}>
            <Image
                source={Images.handshake}
                style={HomeStyles.cardImage}
            />
            <Text style={HomeStyles.text3}>
                {t('YouDontHaveIndividualAccount')}
            </Text>

            <TouchableOpacity
                style={HomeStyles.reqButton}
                onPress={() => {
                    handleRequstSend();
                }}>
                <Text style={HomeStyles.text6}>
                    {props.userData?.clinic
                        ? 'Request Sent'
                        : t('SendRequestForIndividualAccount')}
                </Text>
            </TouchableOpacity>
        </View>
    ) : selectedClinicId == 0 &&
        props.isVerified != 1 &&
        props.isVerified != 4 &&
        !props.individual &&
        props.userData?.clinic ? (
        <View style={HomeStyles.card}>
            <Image
                source={Images.documents}
                style={HomeStyles.cardImage}
            />
            <Text style={HomeStyles.text7}>
                {t('WaitForContractUpload')}
            </Text>
        </View>
    ) : props.individual &&
        props.isVerified === 2 &&
        props.userData?.isContractSend == 0 &&
        selectedClinicId == 0 ? (
        <View style={HomeStyles.card}>
            <Image
                source={Images.documents}
                style={HomeStyles.cardImage}
            />
            <Text style={HomeStyles.text}>
                {t('YourAccountHasYetToBeVerified')}
            </Text>
        </View>
    ) : props.isVerified === 3 && selectedClinicId == 0 ? (
        <View style={{ flex: 1 }}>
            <FlatList
                data={rejectionData(t, props.userData)}
                renderItem={renderItem}
                keyExtractor={(_, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
            />
        </View>
    ) : props.isVerified === 4 &&
        props.userData?.isContractSend == 1 &&
        selectedClinicId == 0 ? (
        <View style={HomeStyles.card}>
            <Image
                source={Images.handshake}
                style={HomeStyles.cardImage}
            />
            <Text style={HomeStyles.text}>
                {t('PleaseCompleteYourProfile')}
            </Text>
            <CustomButton
                title={t('FinishSetup')}
                height={'16%'}
                width={'45%'}
                backgroundColor={Colors.lightblue3}
                textColor={Colors.blue}
                onPress={handleContractDetails}
            />
        </View>
    ) : props.isVerified == 5 &&
        props.individual &&
        selectedClinicId == 0 ? (
        <View style={HomeStyles.card}>
            <Image
                source={Images.documents}
                style={HomeStyles.cardImage}
            />
            <Text style={HomeStyles.text}>
                {t('IndividualProfileUnderReview')}
            </Text>
        </View>
    ) : (
        <View style={HomeStyles.card}>
            <Image
                source={Images.documents}
                style={HomeStyles.cardImage}
            />
            <Text style={HomeStyles.text}>
                {t('WaitForContractUpload')}
            </Text>
        </View>
    )}
</FloatingBackgroundCard>