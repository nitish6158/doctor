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
    FlatList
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
    GetCountsAction
} from '../../../Redux/actions'
import { FILE_BASE_URL } from '../../../Redux/config';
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


    const [selectedClinicName, setSelectedClinicName]
        = useState(
            props?.userData?.clinicResponseList?.length > 0
                ?
                props?.userData?.clinicResponseList?.[0].clinicName
                :
                t('Self'))

    const [selectedClinicId, setSelectedClinicId]
        =
        useState(
            props?.userData?.clinicResponseList?.length > 0
                ?
                props?.userData?.clinicResponseList?.[0].id
                :
                0
        )
    const [allClinics, setAllClinics] = useState(
        [
            ...(props.userData?.clinicResponseList?.filter(item => item.id !== selectedClinicId) || []),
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
    const clinicname = [
        {
            id: 1,
            name: " salooja"
        },
        {
            id: 2,
            name: " salooja"
        },
        {
            id: 3,
            name: " salooja"
        },
        {
            id: 4,
            name: " salooja"
        },
        {
            id: 5,
            name: " salooja"
        },
        {
            id: 6,
            name: "bombay"
        },
        {
            id: 7,
            name: "patidar"
        },
        {
            id: 8,
            name: " salooja"
        },
        {
            id: 9,
            name: " salooja"
        },


    ]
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
    }

    const handleCloseBankModal = () => {
        setIsBankModalOpen(false)
    }

    const renderclinicname = ({ item }) => {
        console.log("itemm", item);
        if (item.id == selectedClinicId) {
            return null
        }
        return (
            <TouchableOpacity
                onPress={() => {
                    setSelectedClinicId(item.id)
                    setSelectedClinicName(item.clinicName); // previously was item.name
                    setMenuVisible(false); // properly close dropdown
                    setGlobalClinicId({
                        ClinicId: item.id,
                        ClinicName: item.clinicName,
                    });
                }}
                style={{
                    borderColor: Colors.light_blue,
                    paddingHorizontal: "4.5%",
                    paddingVertical: "5%",
                    width: "100%",
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 1,
                    backgroundColor: Colors.lightblue4, // optional: match dropdown
                }}
            >
                <View style={HomeStyles.dropdownIMGText} >
                    <Image
                        source={Images.icon_hospital}
                        style={HomeStyles.iconStyle2}
                    />
                    <Text
                        style={[HomeStyles.speciality5,]}>
                        {item.clinicName}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };


    const updateUserData = useCallback(async () => {
        await props.UpdateUserInfo(props.userId);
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
            setGlobalClinicId({
                ClinicId: props?.userData?.clinicResponseList?.[0].id,
                ClinicName: props?.userData?.clinicResponseList?.[0].clinicName,
            })
            getConsultationCounts()
        }
    }, [])
    return (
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
                        {(!props.individual && selectedClinicId != 0) || props.isVerified === 1 || (props.individual && props.userData?.clinicResponseList?.length > 0) ?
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
                                                <Text style={HomeStyles.totalValue}>{props?.countObject?.total}</Text>
                                            </View>
                                            <View style={[HomeStyles.totalArea, { borderLeftWidth: 0.5, width: '60%', }]}>
                                                <Text style={HomeStyles.totalText}>{t('Completed')}</Text>
                                                <Text style={HomeStyles.totalValue}>{props?.countObject?.completed}</Text>
                                            </View>
                                        </View>

                                        <CustomButton
                                            title={t('ViewMore')}
                                            width='100%'
                                            height={'15%'}
                                            textStyle={HomeStyles.buttonTextStyle}
                                            type={'home'}
                                            onPress={() => { props.navigation.navigate('AppointmentScreen') }}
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
                            props.individual && props.isVerified === 2 && props.userData?.isContractSend == 0 && selectedClinicId == 0 ?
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
                                props.isVerified === 3 && selectedClinicId == 0 ?
                                    <View style={{ flex: 1 }}>
                                        <FlatList
                                            data={rejectionData(t, props.userData)}
                                            renderItem={renderItem}
                                            keyExtractor={(_, index) => index.toString()}
                                            showsVerticalScrollIndicator={false}
                                            scrollEnabled={false}  // Allow scrolling when options exceed the limit
                                        />
                                    </View>
                                    :
                                    (props.isVerified === 4
                                        && props.userData?.isContractSend == 1
                                        && selectedClinicId == 0)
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
                                        props.isVerified == 5 && !props.individual ?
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
                                            props.isVerified != 1 && selectedClinicId == 0 && !props.individual ?
                                                <View style={HomeStyles.card} >
                                                    <Image
                                                        source={Images.handshake}
                                                        style={HomeStyles.cardImage}
                                                    />
                                                    <Text
                                                        style={HomeStyles.text3}
                                                    >{t('YouDontHaveIndividualAccount')}</Text>
                                                    <CustomButton
                                                        title={props.individualRequestStatus == 200
                                                            ?
                                                            "Request Sent"
                                                            : t('SendRequestForIndividualAccount')}
                                                        height={'16%'}
                                                        width={'95%'}
                                                        backgroundColor={Colors.lightblue3}
                                                        textColor={Colors.blue}
                                                        onPress={handleRequstSend}
                                                    />
                                                </View>
                                                :
                                                <View style={HomeStyles.card}>
                                                    <Image
                                                        source={Images.documents}
                                                        style={HomeStyles.cardImage}
                                                    />
                                                    <Text
                                                        style={HomeStyles.text}
                                                    >{t('ContractNotVerified')}</Text>
                                                </View>
                        }
                    </FloatingBackgroundCard>
                    <Loader
                        visible={props.individualRequestLoading}
                    />
                    <BankModal
                        isModalOpen={isBankModalOpen}
                        onClose={handleCloseBankModal}
                        buttonOnpress={handleBankDetails}
                    />
                </View>
                {props.userData?.clinicResponseList?.length > 0 && menuVisible &&
                    <View style={{
                        position: "absolute",
                        maxHeight: "40%",
                        width: (wp * 55) / 100,
                        backgroundColor: Colors.lightblue4,
                        top: "10%",
                        marginLeft: '3%',
                        borderRadius: 10
                    }}>
                        <FlatList
                            data={
                                [{ id: 0, clinicName: 'Self' }, ...(props.userData?.clinicResponseList?.filter(item => item.id !== selectedClinicId) || [])]
                            }
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={renderclinicname}
                            showsVerticalScrollIndicator={false}
                            scrollEnabled={false}
                            nestedScrollEnabled={true}
                        />
                    </View>
                }
            </ScrollView>
        </ImageBackground>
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
        // individual: false,
        allClinics: state.getAllClinicReducer.data,
        profileImageUrl: state.authReducer.profileImageUrl,

        individualRequestLoading: state.authReducer.individualRequestLoading,
        individualRequestStatus: state.authReducer.individualRequestStatus,
        countObject: state.HomeReducer.data,
        // countObject:
        // {
        //     "loading": false,
        //     "upcoming": 0,
        //     "completed": 999999,
        //     "expired": 0,
        //     "cancelledbypatient": 0,
        //     "cancelledbydoctor": 0,
        //     "total": 999999,
        // },
    };
};

const mapDispatchToProps = {
    UpdateUserInfo,
    GetAllClinicAction,
    UpdateClinicIdAction,
    SendIndividualRequest,
    GetCountsAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(HomeScreen);

