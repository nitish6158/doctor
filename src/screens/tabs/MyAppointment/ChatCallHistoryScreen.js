import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ImageBackground,
    FlatList,
    TouchableOpacity,
    Image,
    Pressable,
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
const ChatCallHistoryScreen = (props) => {
    const [activeTab, setActiveTab] = useState('Chat');
    const [chatData, setChatData] = useState([]);
    const [chatLoading, setChatLoading] = useState(true);
    const t = useTranslation();

    const callData = [];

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
        props.navigation.navigate('ChatHistory', {
            appointmentId: chat.appointmentId,
            currentUserId: props?.userId,
            currentUserName:
                props?.userId === chat.doctorId ? chat.doctorName : chat.patientName,
            otherUserId:
                props?.userId === chat.doctorId ? chat.patientId : chat.doctorId,
            otherUserName:
                props?.userId === chat.doctorId ? chat.patientName : chat.doctorName,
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
                <Image source={item.image} style={ChatCallStyles.profileImage} />
                <View style={ChatCallStyles.textContainer}>
                    <Text style={ChatCallStyles.nameText}>{item.name}</Text>
                    <Text style={ChatCallStyles.subText}>
                        {`${item.duration} | ${item.date}`}
                    </Text>
                </View>
                <TouchableOpacity style={ChatCallStyles.iconWrapper}>
                    <Image source={Images.call_Icon} style={ChatCallStyles.icon} />
                </TouchableOpacity>
            </View>
        </ListingCard>
    );

    const isChatTab = activeTab === 'Chat';
    const isLoading = isChatTab ? chatLoading : props.loading;
    const currentData = isChatTab ? chatData : callData;
    const renderItem = isChatTab ? renderChatItem : renderCallItem;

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
                    <Image source={Images.back_Icon} style={ChatCallStyles.backIcon} />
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
                            ]}>
                                {t('Call')}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {currentData.length > 0 && (
                        <FlatList
                            data={currentData}
                            renderItem={renderItem}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={{ alignItems: 'center' }}
                            showsVerticalScrollIndicator={false}
                        />
                    )}

                    {!isLoading && currentData.length === 0 && (
                        <Image
                            source={Images.nodatafound}
                            style={ChatCallStyles.NoDataFound}
                        />
                    )}
                </FloatingBackgroundCard>
            </View>
        </ImageBackground>
    );
};


const mapStateToProps = state => {
    return {
        userData: state.authReducer.userData,
        GlobalSelectedClinicId: state.authReducer.selectedClinicId,
        GlobalSelectedClinicName: state.authReducer.selectedClinicName,
        userId: state.authReducer.userId,
        appLanguage: state.authReducer.appLanguage,
    };
};

const mapDispatchToProps = {
    UpdateUserInfo,
};
export default connect(mapStateToProps, mapDispatchToProps)(ChatCallHistoryScreen);

