import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    ScrollView,
    Text,
    ImageBackground,
    TouchableOpacity,
    Image,
    BackHandler,
    RefreshControl,
    FlatList,
    Pressable,
} from 'react-native';
import { Colors, Fonts, ResponsiveFont, WindowWidth as wp, Images } from '../../../assets';
import { HomeStyles } from './HomeStyles';
import { CustomButton } from '../../../components/button';
import { FloatingBackgroundCard } from '../../../components/card';
import { connect } from 'react-redux';
import { useTranslation } from '../../../components/customhooks';
import { useFocusEffect } from '@react-navigation/native';
import { BankModal, Loader, SuccessFailModal } from '../../../components/modal';
import {
    UpdateUserInfo,
    GetAllClinicAction,
    UpdateClinicIdAction,
    SendIndividualRequest,
    GetCountsAction,
    ClearStatusOfRequestIndividual
} from '../../../Redux/actions'
import { FILE_BASE_URL } from '../../../Redux/config';
import ClinicDropdownItem from './ClinicDropdownItem';
const localclinic = [
    {
        "id": '1',
        "clinicName": 'CHL',

    },
    {
        "id": '2',
        "clinicName": 'bHL',

    },
    {
        "id": '3',
        "clinicName": 'ChghgL',

    },
    {
        "id": '5',
        "clinicName": 'CsdsddHL',

    },
]
const HomeScreen = (props) => {
    const t = useTranslation();

    const [refreshing, setRefreshing] = useState(false);

    const userProfilePicture = FILE_BASE_URL + props?.profileImageUrl;
    const [menuVisible, setMenuVisible] = useState(false);


    // const [selectedClinicName, setSelectedClinicName]
    //     = useState(
    //         props?.userData?.clinicResponseList?.length > 0
    //             ?
    //             props?.userData?.clinicResponseList?.[0].clinicName
    //             :
    //             t('Self'))

    // const [selectedClinicId, setSelectedClinicId]
    //     =
    //     useState(
    //         props?.userData?.clinicResponseList?.length > 0
    //             ?
    //             props?.userData?.clinicResponseList?.[0].id
    //             :
    //             0
    //     )
    const [selectedClinicId, setSelectedClinicId] = useState(props.GlobalSelectedClinicId || 0);
    const [selectedClinicName, setSelectedClinicName] = useState(props.GlobalSelectedClinicName || t('Self'));

    const [allClinics, setAllClinics] = useState(
        [
            ...(props.userData?.clinicResponseList?.filter(item => item?.id !== selectedClinicId) || []),
            { id: 0, clinicName: t('Self') }
        ]
    )
    const openMenu = () => { setMenuVisible(true); }
    const closeMenu = () => setMenuVisible(false);
    const handleBankDetails = () => {
        setIsBankModalOpen(false)
        props.navigation.navigate('BankFormScreen');
    }
    const handleContractDetails = () => {
        //props.navigation.navigate('ContractScreen');
        props.navigation.navigate('AccountScreen');
    }

    const handleRequstSend = async () => {
        await props.SendIndividualRequest(props.userId)
    }

    const [isBankModalOpen, setIsBankModalOpen] = useState(false)

    useFocusEffect(
        React.useCallback(() => {
            const backAction = () => {
                BackHandler.exitApp();
                return true;
            };
            const backHandler = BackHandler.addEventListener(
                'hardwareBackPress',
                backAction,
            );
            return () => backHandler.remove();
        }, []),
    );

    // useFocusEffect(
    //     useCallback(() => {
    //         // if (props?.isVerified === 1 || !props.individual) return; // Stop polling if already verified

    //         const interval = setInterval(() => {
    //             updateUserData();
    //         }, 50000);

    //         return () => {
    //             clearInterval(interval); // Cleanup when screen is unfocused
    //         };
    //     }, [props?.isVerified, updateUserData])
    // );
    const fetchAllClinics = async () => {
        await props.GetAllClinicAction(props.userId);
        // await props.GetAllClinicAction(25);
    }

    const setGlobalClinicId = async (obj) => {
        await props.UpdateClinicIdAction(obj);
        await updateUserData();
        await getConsultationCounts();
    }

    const handleCloseBankModal = () => {
        setIsBankModalOpen(false)
    }

    const renderClinicName = ({ item }) => (
        <ClinicDropdownItem
            item={item}
            selectedClinicId={selectedClinicId}
            setSelectedClinicId={setSelectedClinicId}
            setSelectedClinicName={setSelectedClinicName}
            setMenuVisible={setMenuVisible}
            setGlobalClinicId={setGlobalClinicId}
        />
    );

    const updateUserData = useCallback(async () => {
        const req = {
            doctorId: props?.userId,
            doctorStaffId: props?.userData?.doctorStaff ? props?.userData?.doctorStaffResponse?.id : 0
        }
        await props.UpdateUserInfo(req);
    }, [props.userId, props.UpdateUserInfo]);


    const getConsultationCounts = useCallback(async () => {
        await props.GetCountsAction({
            clinicId: selectedClinicId,
            userId: props.userId,
        });
    }, [props.userId, props.GetCountsAction, selectedClinicId]);

    const onRefresh = async () => {
        setRefreshing(true);
        await updateUserData();
        await getConsultationCounts();
        setRefreshing(false);
    };

    const renderItem = ({ item }) => item;

    const rejectionData = (t, userData) => {
        const items = [
            <Image
                source={Images.filenotfound}
                style={HomeStyles.cardImage2}
            />,
            <Text style={HomeStyles.text2}>
                {t('ApplicationRejected')}
            </Text>,
        ];

        if (userData?.remark && userData?.remark !== '') {
            items.push(
                <Text style={HomeStyles.resion}>
                    {t('ApplicationRejectionReason')}
                </Text>
            );
            items.push(
                <View style={HomeStyles.resiontextContainer}>
                    <Text
                        style={HomeStyles.resiontext}
                        numberOfLines={null}
                        ellipsizeMode="tail"
                    >
                        {userData?.remark}
                    </Text>
                </View>
            );
        }

        return items;
    };

    useEffect(() => {
        if (props?.userData?.clinicResponseList?.length > 0) {
            setGlobalClinicId(
                props?.userData?.clinicResponseList?.[0],
            )
            updateUserData();
            getConsultationCounts()
        }
    }, [])
    const clearStatus = async () => {
        await props.ClearStatusOfRequestIndividual()
        await updateUserData();
    }
    useEffect(() => {
        if (props.individualRequestStatus == 200) {
            clearStatus()
        }
    }, [props.individualRequestStatus])
    return (
        <Pressable
            onPress={() => {
                if (menuVisible) setMenuVisible(false);
                // Keyboard.dismiss();
            }}
            style={{ flex: 1, height: '100%', width: '100%' }}
        >
            <ImageBackground
                source={Images.backgroundImage}
                style={HomeStyles.background}
                resizeMode="cover"
            >
                <ScrollView
                    contentContainerStyle={{ flex: 1 }}
                    nestedScrollEnabled={true}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                >
                    <View style={HomeStyles.topView}>
                        <View style={HomeStyles.header}>
                            <View style={HomeStyles.buttonHeader}>
                                <View style={
                                    [
                                        HomeStyles.buttonContainer,
                                        {
                                            justifyContent: props.userData?.clinicResponseList?.length > 0
                                                ?
                                                'space-between'
                                                :
                                                'flex-end'
                                        }
                                    ]
                                }>
                                    <View style={HomeStyles.buttonSubContainer}>
                                        <View style={HomeStyles.dropdownWrapper}>
                                            {
                                                props.userData?.clinicResponseList?.length > 0 &&
                                                <TouchableOpacity onPress={() => openMenu()}
                                                    style={HomeStyles.dropdownContainer}>
                                                    <View style={HomeStyles.dropdownIMGText}>
                                                        <Image
                                                            source={Images.icon_hospital}
                                                            style={HomeStyles.iconStyle2}
                                                        />
                                                        <Text style={HomeStyles.speciality5}>
                                                            {selectedClinicName}
                                                        </Text>
                                                    </View>
                                                    <Image
                                                        source={Images.icon_dropdown3}
                                                        style={HomeStyles.iconStyle2}
                                                    />
                                                </TouchableOpacity>
                                            }
                                        </View>
                                        <View style={{ flexDirection: "row" }}>
                                            <TouchableOpacity
                                                onPress={() => { props.navigation.navigate('ChatCallHistoryScreen') }}
                                                style={HomeStyles.chatButtonContainer}>
                                                <Image
                                                    source={Images.icon_chat}
                                                    style={HomeStyles.iconStyle}
                                                />
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={HomeStyles.notificationButtonContainer}
                                                onPress={() => props.navigation.navigate('NotificationScreen')}
                                            >
                                                <Image
                                                    source={Images.icon_notification}
                                                    style={HomeStyles.iconStyle}
                                                />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            </View>
                            <View style={HomeStyles.textHeader}>
                                <Text style={HomeStyles.textHeaderContent}>{t('HopeYoureFeelingWellToday')}</Text>
                            </View>
                        </View>
                        <View style={HomeStyles.details}>
                            <View style={HomeStyles.textContainer}>
                                <Text style={HomeStyles.doctorName}>
                                    {`${props?.userData?.firstName?.charAt(0).toUpperCase() + props?.userData?.firstName?.slice(1).toLowerCase()} ${props?.userData?.lastName?.charAt(0).toUpperCase() + props?.userData?.lastName?.slice(1).toLowerCase()}`}
                                </Text>
                                <View style={HomeStyles.specialityContainer}>
                                    <Text style={HomeStyles.speciality}>{props?.userData?.specialization}</Text>
                                </View>
                            </View>
                            {props?.userData?.image && props?.userData?.image != '' ?
                                <Image source={
                                    { uri: userProfilePicture }
                                } style={HomeStyles.doctorImage}
                                />
                                :
                                <Image source={
                                    Images.Thumbnail
                                } style={HomeStyles.doctorImage}
                                />
                            }
                        </View>
                    </View>

                    <View style={HomeStyles.bottomView}>
                        <FloatingBackgroundCard customStyles={HomeStyles.customStyles}>
                            {
                                (
                                    props.userData?.clinicResponseList?.length > 0 && selectedClinicId != 0
                                    ||
                                    props.userData?.clinicResponseList?.length > 0 && selectedClinicId == 0 && props.isVerified == 1
                                    ||
                                    selectedClinicId == 0 && props.isVerified == 1
                                )
                                    ?
                                    <View>
                                        <View style={HomeStyles.dashboardtextContainer}>
                                            <Text style={HomeStyles.dashboardtext}>{t('Dashboard')}</Text>
                                        </View>
                                        <View style={HomeStyles.dashboardItemContainer}>
                                            <View style={HomeStyles.dashboardBox}>

                                                <View style={HomeStyles.dashboardBoxTitleContainer}>
                                                    <View style={HomeStyles.dashboardBoxIconContainer}>
                                                        <Image source={Images.icon_firstAddBox} style={HomeStyles.firstAddBoxIcon} />
                                                    </View>
                                                    <Text style={HomeStyles.boxHeadingText}>{t('Consultations')}</Text>
                                                </View>

                                                <View style={HomeStyles.dashboardUnderBox}>
                                                    <View style={[HomeStyles.totalArea, { borderRightWidth: 0.5, width: '40%', }]}>
                                                        <Text style={HomeStyles.totalText}>{t('Total')}</Text>
                                                        <Text style={HomeStyles.totalValue}>{props?.countObject?.total || 0}</Text>
                                                    </View>
                                                    <View style={[HomeStyles.totalArea, { borderLeftWidth: 0.5, width: '60%', }]}>
                                                        <Text style={HomeStyles.totalText}>{t('Completed')}</Text>
                                                        <Text style={HomeStyles.totalValue}>{props?.countObject?.completed || 0}</Text>
                                                    </View>
                                                </View>

                                                <CustomButton
                                                    title={t('ViewMore')}
                                                    width='100%'
                                                    height={'15%'}
                                                    textStyle={HomeStyles.buttonTextStyle}
                                                    type={'home'}
                                                    onPress={() => { props.navigation.navigate('MyAppointment') }}
                                                />
                                            </View>
                                            <View style={HomeStyles.dashboardBox}>

                                                <View style={HomeStyles.dashboardBoxTitleContainer}>
                                                    <View style={HomeStyles.dashboardBoxIconContainer}>
                                                        <Image source={Images.icon_chat2} style={HomeStyles.firstAddBoxIcon} />
                                                    </View>
                                                    <Text style={HomeStyles.boxHeadingText}>{t('Chat')}</Text>
                                                </View>

                                                <View style={HomeStyles.dashboardUnderBox}>
                                                    <View style={[HomeStyles.totalArea, { borderRightWidth: 0.5, width: '40%', }]}>
                                                        <Text style={HomeStyles.totalText}>{t('Total')}</Text>
                                                        <Text style={HomeStyles.totalValue}>0</Text>
                                                    </View>
                                                    <View style={[HomeStyles.totalArea, { borderLeftWidth: 0.5, width: '60%', }]}>
                                                        <Text style={HomeStyles.totalText}>{t('New')}</Text>
                                                        <Text style={HomeStyles.totalValue}>0</Text>
                                                    </View>
                                                </View>

                                                <CustomButton
                                                    title={t('ViewMore')}
                                                    width='100%'
                                                    height={'15%'}
                                                    textStyle={HomeStyles.buttonTextStyle}
                                                    type={'home'}
                                                    onPress={() => { props.navigation.navigate('ChatCallHistoryScreen') }}
                                                />
                                            </View>
                                        </View>
                                    </View>
                                    :
                                    (
                                        props.isVerified == 5
                                        &&
                                        !props.individual
                                        &&
                                        selectedClinicId == 0
                                    )
                                        ?
                                        <View style={HomeStyles.card}>
                                            <Image
                                                source={Images.documents}
                                                style={HomeStyles.cardImage}
                                            />
                                            <Text
                                                style={HomeStyles.text}
                                            >{t('IndividualProfileUnderReview')}</Text>
                                        </View>
                                        :
                                        (
                                            selectedClinicId == 0
                                            &&
                                            props.isVerified != 1
                                            &&
                                            props.isVerified != 4
                                            &&
                                            !props.individual
                                            &&
                                            !props.userData?.clinic
                                        )
                                            ?
                                            <View style={HomeStyles.card} >
                                                <Image
                                                    source={Images.handshake}
                                                    style={HomeStyles.cardImage}
                                                />
                                                <Text
                                                    style={HomeStyles.text3}
                                                >{t('YouDontHaveIndividualAccount')}</Text>

                                                <TouchableOpacity
                                                    style={HomeStyles.reqButton}
                                                    onPress={() => { handleRequstSend() }}
                                                >
                                                    <Text
                                                        style={HomeStyles.text6}
                                                    >{props.userData?.clinic
                                                        ?
                                                        "Request Sent"
                                                        : t('SendRequestForIndividualAccount')}</Text>
                                                </TouchableOpacity>
                                            </View>
                                            :
                                            (
                                                selectedClinicId == 0
                                                &&
                                                props.isVerified != 1
                                                &&
                                                props.isVerified != 4
                                                &&
                                                !props.individual
                                                &&
                                                props.userData?.clinic
                                            )
                                                ?
                                                <View style={HomeStyles.card}>
                                                    <Image
                                                        source={Images.documents}
                                                        style={HomeStyles.cardImage}
                                                    />
                                                    <Text
                                                        style={HomeStyles.text7}
                                                    >{t('WaitForContractUpload')}</Text>
                                                </View>
                                                :
                                                (
                                                    props.individual
                                                    &&
                                                    props.isVerified === 2
                                                    &&
                                                    props.userData?.isContractSend == 0
                                                    && selectedClinicId == 0
                                                )
                                                    ?
                                                    <View style={HomeStyles.card}>
                                                        <Image
                                                            source={Images.documents}
                                                            style={HomeStyles.cardImage}
                                                        />
                                                        <Text
                                                            style={HomeStyles.text}
                                                        >{t('YourAccountHasYetToBeVerified')}</Text>
                                                    </View>

                                                    :
                                                    (
                                                        props.isVerified === 3
                                                        &&
                                                        selectedClinicId == 0
                                                    )
                                                        ?
                                                        <View style={{ flex: 1 }}>
                                                            <FlatList
                                                                data={rejectionData(t, props.userData)}
                                                                renderItem={renderItem}
                                                                keyExtractor={(_, index) => index.toString()}
                                                                showsVerticalScrollIndicator={false}
                                                                scrollEnabled={false}
                                                            />
                                                        </View>

                                                        :
                                                        (
                                                            props.isVerified === 4
                                                            &&
                                                            props.userData?.isContractSend == 1
                                                            &&
                                                            selectedClinicId == 0
                                                        )
                                                            ?
                                                            <View style={HomeStyles.card} >
                                                                <Image
                                                                    source={Images.handshake}
                                                                    style={HomeStyles.cardImage}
                                                                />
                                                                <Text
                                                                    style={HomeStyles.text}
                                                                >{t('PleaseCompleteYourProfile')}</Text>
                                                                <CustomButton
                                                                    title={t('FinishSetup')}
                                                                    height={'16%'}
                                                                    width={'45%'}
                                                                    backgroundColor={Colors.lightblue3}
                                                                    textColor={Colors.blue}
                                                                    onPress={handleContractDetails}
                                                                />
                                                            </View>
                                                            :
                                                            (
                                                                props.isVerified == 5
                                                                &&
                                                                props.individual
                                                                &&
                                                                selectedClinicId == 0
                                                            )
                                                                ?
                                                                <View style={HomeStyles.card}>
                                                                    <Image
                                                                        source={Images.documents}
                                                                        style={HomeStyles.cardImage}
                                                                    />
                                                                    <Text
                                                                        style={HomeStyles.text}
                                                                    >{t('IndividualProfileUnderReview')}</Text>
                                                                </View>
                                                                :
                                                                <View style={HomeStyles.card}>
                                                                    <Image
                                                                        source={Images.documents}
                                                                        style={HomeStyles.cardImage}
                                                                    />
                                                                    <Text
                                                                        style={HomeStyles.text}
                                                                    >{t('WaitForContractUpload')}</Text>
                                                                </View>
                            }
                        </FloatingBackgroundCard>
                        <Loader
                            visible={
                                props.individualRequestLoading
                                ||
                                props.updateLoading
                                ||
                                props.countLoading
                            }
                        />
                        <BankModal
                            isModalOpen={isBankModalOpen}
                            onClose={handleCloseBankModal}
                            buttonOnpress={handleBankDetails}
                        />
                    </View>
                    {
                        (
                            props.userData?.clinicResponseList?.length > 0
                            &&
                            menuVisible
                        )
                        &&
                        <View style={HomeStyles.cardView}>
                            <FlatList
                                data={
                                    [{ id: 0, clinicName: 'Self' }, ...(props.userData?.clinicResponseList?.filter(item => item?.id !== selectedClinicId) || [])]
                                }
                                keyExtractor={(item) => item?.id.toString()}
                                renderItem={renderClinicName}
                                showsVerticalScrollIndicator={false}
                                scrollEnabled={false}
                                nestedScrollEnabled={true}
                            />
                        </View>
                    }
                </ScrollView>
            </ImageBackground>
        </Pressable>
    );
};


const mapStateToProps = state => {
    return {
        isVerified: state.authReducer.isVerified,
        userData: state.authReducer.userData,
        GlobalSelectedClinicId: state.authReducer.selectedClinicId,
        GlobalSelectedClinicName: state.authReducer.selectedClinicName,
        // isVerified: 3, //  2-4-5-3/1  6 for bank 
        updateLoading: state.bankReducer.updateLoading,
        userId: state.authReducer.userId,
        individual: state.authReducer.individual,
        allClinics: state.getAllClinicReducer.data,
        profileImageUrl: state.authReducer.profileImageUrl,

        individualRequestLoading: state.authReducer.individualRequestLoading,
        individualRequestStatus: state.authReducer.individualRequestStatus,
        countObject: state.HomeReducer.data,
        countLoading: state.HomeReducer.loading,
    };
};

const mapDispatchToProps = {
    UpdateUserInfo,
    GetAllClinicAction,
    UpdateClinicIdAction,
    SendIndividualRequest,
    GetCountsAction,
    ClearStatusOfRequestIndividual,
};
export default connect(mapStateToProps, mapDispatchToProps)(HomeScreen);

