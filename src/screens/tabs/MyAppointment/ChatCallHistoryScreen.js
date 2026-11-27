import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ImageBackground,
    FlatList,
    TouchableOpacity,
    Image,
    Pressable,
    I18nManager
} from 'react-native';
import {
    Images,
} from '../../../assets';
import { FloatingBackgroundCard, ListingCard } from '../../../components/card';
import { ChatCallStyles } from './ChatCallStyles';
import { useTranslation } from '../../../components/customhooks';
import firestore from '@react-native-firebase/firestore';
import moment from 'moment';
import { UpdateUserInfo } from '../../../Redux/actions';
import { connect } from 'react-redux';
import { CallHistoryAction } from '../../../Redux/actions/AppointmentAction';
import { Loader } from '../../../components/modal';
import { FILE_BASE_URL } from '../../../Redux/config';
import { formatNotificationDate } from '../../../utility/Helperfunction';
const ChatCallHistoryScreen = (props) => {
    const [activeTab, setActiveTab] = useState('Chat');
    const [chatData, setChatData] = useState([]);
    const [chatLoading, setChatLoading] = useState(true);
    const t = useTranslation();
    const [refreshingChat, setRefreshingChat] = useState(false);
    const [refreshingCall, setRefreshingCall] = useState(false);


    useEffect(() => {
        if (!props?.userId) return;

        const unsubscribe = firestore()
            .collection('chats')
            .where('participants', 'array-contains', String(props?.userId))
            .orderBy('lastMessageTime', 'desc')
            .onSnapshot(
                snapshot => {
                    const chatList = snapshot.docs.map(doc => {
                        const data = doc.data();
                        return {
                            id: doc.id,
                            appointmentId: data.appointmentId,
                            doctorId: data.doctorId,
                            patientId: data.patientId,
                            doctorName: data.doctorName,
                            patientName: data.patientName,
                            lastMessage: data.lastMessage,
                            date: formatTimestamp(data.lastMessageTime),
                            image: Images.doctorImage,
                        };
                    });

                    console.log(chatList)
                    setChatData(chatList);
                    setChatLoading(false);
                },
                error => {
                    console.error('Firestore error:', error);
                    setChatLoading(false);
                }
            );

        return () => unsubscribe();
    }, [props?.userId]);

    const formatTimestamp = (timestamp) => {
        if (!timestamp?.seconds) return '';
        const date = new Date(
            timestamp.seconds * 1000 + timestamp.nanoseconds / 1000000
        );
        return moment(date).format('DD MMM YYYY, h:mm A');
    };

    const openChat = chat => {
        let tempId = String(Date.now)
        let appointmentData = {
            "id": tempId,
            "doctorResponse": props?.userData,
            "patientResponse": {
                "id": chat.patientId,
                "fullName": chat.patientName,
                "image": chat.image,
            }
        }
        props.navigation.navigate('ChatHistory', {
            appointmentId: tempId,
            currentUserId: props?.userData?.id,
            image: chat?.image,
            currentUserName: (props?.userData?.firstName + " " + props?.userData?.lastName),
            otherUserId: chat?.id,
            otherUserName: chat?.fullName,
            appointmentData: appointmentData,
            setIsSessionCompleted: () => { },
            completeAppointment: () => { },
        });
    };


    const renderChatItem = ({ item }) => (
        <ListingCard>
            <Pressable
                onPress={() => openChat(item)}>
                <View style={ChatCallStyles.listItem}>
                    <Image
                        source={item.image}
                        style={ChatCallStyles.profileImage}
                        resizeMode='contain'
                    />
                    <View style={ChatCallStyles.textContainer}>
                        <Text style={ChatCallStyles.nameText}>{item.patientName}</Text>
                        <Text numberOfLines={1} style={ChatCallStyles.subText}>
                            {item.lastMessage}
                        </Text>
                        <Text style={ChatCallStyles.subText}>{item.date}</Text>
                    </View>
                    <TouchableOpacity style={ChatCallStyles.iconWrapper}>
                        <Image
                            source={Images.icon_chat2}
                            style={ChatCallStyles.icon}

                        />
                    </TouchableOpacity>
                </View>
            </Pressable>
        </ListingCard>
    );

    const renderCallItem = ({ item }) => (
        <ListingCard>
            <View style={ChatCallStyles.listItem}>
                <Image source={
                    item?.image && item?.image != '' && item?.image?.toLowerCase() != 'string' ?
                        { uri: FILE_BASE_URL + item?.image }
                        :
                        Images.patientIcon
                } style={ChatCallStyles.profileImage} />
                <View style={ChatCallStyles.textContainer}>
                    <Text style={ChatCallStyles.nameText}>{item.name}</Text>
                    <Text style={ChatCallStyles.subText}>{formatNotificationDate(item.dateTime)}</Text>
                </View>
                <TouchableOpacity style={ChatCallStyles.iconWrapper}>
                    <Image
                        source={
                            item?.callMode?.toLowerCase() === 'video' ?
                                Images.videoCall_Icon
                                :
                                Images.call_Icon
                        }
                        style={ChatCallStyles.icon}
                    />

                </TouchableOpacity>
            </View>
        </ListingCard>
    );

    const isChatTab = activeTab === 'Chat';
    const isLoading = isChatTab ? chatLoading : props.loadingOfCall;
    const currentData = isChatTab ? chatData || [] : props.callData || [];
    const renderItem = isChatTab ? renderChatItem : renderCallItem;
    const fetchCallHistory = async () => {
        await props.CallHistoryAction(props.userId)
    }
    useEffect(() => {
        fetchCallHistory()
    }, [])
    const refreshChatHistory = () => {
        setRefreshingChat(true);

        const unsubscribe = firestore()
            .collection('chats')
            .where('participants', 'array-contains', String(props?.userId))
            .orderBy('lastMessageTime', 'desc')
            .get()
            .then(snapshot => {
                const chatList = snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        appointmentId: data.appointmentId,
                        doctorId: data.doctorId,
                        patientId: data.patientId,
                        doctorName: data.doctorName,
                        patientName: data.patientName,
                        lastMessage: data.lastMessage,
                        date: formatTimestamp(data.lastMessageTime),
                        image: Images.doctorImage,
                    };
                });
                setChatData(chatList);
            })
            .catch(error => {
                console.error('Refresh chat error:', error);
            })
            .finally(() => {
                setRefreshingChat(false);
            });
    };

    const refreshCallHistory = () => {
        setRefreshingCall(true);
        props.CallHistoryAction(props.userId).finally(() => {
            setRefreshingCall(false);
        });
    };

    return (
        <ImageBackground
            source={Images.backgroundImage}
            style={ChatCallStyles.background}
            resizeMode="cover"
        >
            <View style={ChatCallStyles.topView}>
                <TouchableOpacity
                    style={ChatCallStyles.tabNameContainer1}
                    onPress={() => props.navigation.goBack()}
                >
                    <Image source={Images.back_Icon} style={[ChatCallStyles.backIcon,
                    {
                        transform: [
                            {
                                scaleX: I18nManager.isRTL ? -1 : 1,
                            },
                        ],
                    },
                    ]} />
                </TouchableOpacity>
                <View style={ChatCallStyles.tabNameContainer}>
                    <Text style={ChatCallStyles.tabName}>{t('MyHistory')}</Text>
                </View>
            </View>

            <View style={ChatCallStyles.bottomView}>
                <FloatingBackgroundCard>
                    <View style={ChatCallStyles.tabRow}>
                        <TouchableOpacity
                            style={[ChatCallStyles.tabButton, isChatTab && ChatCallStyles.activeTab]}
                            onPress={() => setActiveTab('Chat')}
                        >
                            <Text style={[
                                ChatCallStyles.tabText,
                                isChatTab && ChatCallStyles.activeTabText
                            ]}>
                                {t('Chat')}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[ChatCallStyles.tabButton, !isChatTab && ChatCallStyles.activeTab]}
                            onPress={() => setActiveTab('Call')}
                        >
                            <Text style={[
                                ChatCallStyles.tabText,
                                !isChatTab && ChatCallStyles.activeTabText
                            ]}>{t('call')}</Text>
                        </TouchableOpacity>
                    </View>

                    {currentData?.length > 0 && (
                        <FlatList
                            data={currentData}
                            renderItem={renderItem}
                            keyExtractor={(item, index) => item.id?.toString() ?? `key-${index}`}
                            contentContainerStyle={{ alignItems: 'center' }}
                            showsVerticalScrollIndicator={false}
                            refreshing={isChatTab ? refreshingChat : refreshingCall}
                            onRefresh={isChatTab ? refreshChatHistory : refreshCallHistory}
                        />

                    )}

                    {!isLoading && currentData?.length === 0 && (
                        <View style={ChatCallStyles.NoDataFoundContainer}>
                            <Image
                                source={Images.nodatafound}
                                style={ChatCallStyles.NoDataFound}
                                resizeMode="contain"
                            />

                        </View>
                    )}


                </FloatingBackgroundCard>
            </View>
            <Loader
                visible={isLoading || props.loadingOfCall}
            />
        </ImageBackground>
    );
};


const mapStateToProps = state => {
    return {
        userData: state.authReducer.userData,
        GlobalSelectedClinicId: state.authReducer.selectedClinicId,
        GlobalSelectedClinicName: state.authReducer.selectedClinicName,
        userId: state.authReducer.userId,
        callData: state.appointmentReducer.callData,
        loadingOfCall: state.appointmentReducer.loading,
    };
};

const mapDispatchToProps = {
    UpdateUserInfo,
    CallHistoryAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(ChatCallHistoryScreen);

