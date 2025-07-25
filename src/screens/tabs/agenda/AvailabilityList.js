import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity } from 'react-native';
import { Images, Colors, WindowWidth } from '../../../assets';
import { AgendaStyles } from './AgendaStyles';
import { ListingCard } from '../../../components/card';
import { ToastMsg } from '../../../components/Toast';
import { useTranslation } from '../../../components/customhooks';
import { convertTo12HourFormat } from '../../../utility/Helperfunction';

export const AvailabilityList = ({
    type, // 'online' or 'offline'
    slots,
    date,
    selectedSlot,
    setSelectedSlot,
    onDeletePress,
    onEditPress,
    onRestorePress,
    onBlockPress,
}) => {
    const t = useTranslation();
    return (
        <FlatList
            data={slots || []}
            keyExtractor={(item, index) => `${item.clinicId}_${index}`}
            renderItem={({ item }) => {

                const isSelectedCard =
                    selectedSlot?.clinicId === item.clinicId &&
                    selectedSlot?.mode === type;

                const selectedTimeSlot = item.timeSlots?.find(
                    slot => slot.startTime === selectedSlot?.startTime
                );
                return (
                    <ListingCard customStyles={[AgendaStyles.card, { width: WindowWidth * 95 / 100, padding: '0%', }]}>
                        <View style={AgendaStyles.availabilityCard}>
                            <View style={{ flexDirection: "row", justifyContent: 'space-between' }}>
                                <View style={AgendaStyles.availabilityinfo}>
                                    <Text style={AgendaStyles.date}>{date}</Text>
                                    <View style={AgendaStyles.modeButton}>
                                        <Text style={AgendaStyles.modeText}>
                                            {type == 'online' ? t('Online') : t('Offline')}
                                        </Text>
                                    </View>
                                </View>
                                {isSelectedCard && selectedTimeSlot && selectedTimeSlot.isBlockedByTime &&
                                    <TouchableOpacity
                                        style={AgendaStyles.restoreButton}
                                        onPress={() => onRestorePress(selectedSlot)}
                                    >
                                        <Text style={AgendaStyles.restoreText}>{t('Restore')}</Text>
                                    </TouchableOpacity>
                                }
                            </View>


                            <View style={AgendaStyles.tabContainer}>
                                {item.timeSlots?.map((slot, index) => {
                                    const isSelected = selectedSlot &&
                                        selectedSlot.startTime === slot.startTime &&
                                        selectedSlot.clinicId === item.clinicId &&
                                        selectedSlot.mode === type;

                                    return (
                                        <TouchableOpacity
                                            key={index}
                                            style={[AgendaStyles.tabButtonX,
                                            {
                                                backgroundColor: !slot.isBlockedByTime ?
                                                    Colors.shadowBlue :
                                                    Colors.red4
                                            },
                                            item?.isBooked && { backgroundColor: Colors.green },
                                            isSelected && { backgroundColor: Colors.lightblue3 },
                                            ]}
                                            onPress={() => {
                                                setSelectedSlot({
                                                    mode: type,
                                                    clinicId: item.clinicId,
                                                    startTime: slot.startTime,
                                                    endTime: slot.endTime,
                                                    timeSlotId: slot.id,
                                                    date: date,
                                                    location: item.location ? item.location : ""
                                                });
                                            }}
                                        >
                                            <Text style={[
                                                AgendaStyles.tabText,
                                                { color: item?.isBooked ? Colors.white : Colors.black },
                                                { color: slot.isBlockedByTime ? Colors.red5 : Colors.black },
                                            ]
                                            }>
                                                {/* {slot.startTime}{" - "}{slot.endTime} */}
            {convertTo12HourFormat(slot.startTime)}{" - "}{convertTo12HourFormat(slot.endTime)}

                                            </Text>
                                        </TouchableOpacity> 
                                    );
                                })}
                            </View>

                            {item.clinicName && item.clinicName !== "" && (
                                <Text style={AgendaStyles.address2}>{item.clinicName}</Text>
                            )}

                            {item.location && item.location !== "" && type == 'offline' ?

                                <View style={[AgendaStyles.addressContainer2, { alignItems: 'flex-start' }]}>
                                    <Image
                                        source={Images.icon_map}
                                        style={[AgendaStyles.iconStyle3, { marginTop: 5 }]}
                                    />
                                    <Text style={AgendaStyles.address3}>{item.location}</Text>
                                </View>
                                :
                                <>
                                    {item.address && item.address != "" && type == 'offline' &&
                                        <View style={[AgendaStyles.addressContainer2, { alignItems: 'flex-start', }]}>
                                            <Image
                                                source={Images.icon_map}
                                                style={[AgendaStyles.iconStyle3, { marginTop: 5 }]}
                                            />
                                            <Text style={AgendaStyles.address3}>{item.address}</Text>
                                        </View>}
                                </>


                            }

                            <View style={AgendaStyles.AvailalitytbuttonContainer}>
                                <TouchableOpacity
                                    style={AgendaStyles.deleteButtonContainer}
                                    onPress={() => {
                                        const slotToDelete = selectedSlot?.clinicId === item.clinicId && selectedSlot?.mode === type
                                            ? selectedSlot
                                            : null;

                                        if (slotToDelete) {
                                            onDeletePress(slotToDelete); // Pass full slot info for accuracy
                                        } else {
                                            ToastMsg(t('SelectSlotToDeleteFromCard'), "bottom");
                                        }
                                    }}
                                >
                                    <Image source={Images.icon_delete} style={AgendaStyles.iconStyle3} />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={AgendaStyles.editButtonContainer}
                                    onPress={() => {
                                        const slotToEdit = selectedSlot?.clinicId === item.clinicId && selectedSlot?.mode === type
                                            ? selectedSlot
                                            : null;

                                        if (slotToEdit) {
                                            onEditPress({
                                                ...slotToEdit,
                                                location: slotToEdit.location || item.location || item.address || '', // fallback safely
                                            });
                                        } else {
                                            ToastMsg(t('SelectSlotToEditFromCard'), "bottom");
                                        }
                                    }}
                                >
                                    <Text style={AgendaStyles.text}>{t('Edit')}</Text>
                                </TouchableOpacity>

                            </View>
                            {/* {isSelectedCard && selectedTimeSlot &&
                                <View style={AgendaStyles.AvailalitytbuttonContainer3}>
                                    <TouchableOpacity
                                        style={AgendaStyles.ButtonContainer3}
                                        onPress={() => {
                                            const slotToDelete = selectedSlot?.clinicId === item.clinicId && selectedSlot?.mode === type
                                                ? selectedSlot
                                                : null;

                                            if (slotToDelete) {
                                                onDeletePress(slotToDelete); // Pass full slot info for accuracy
                                            } else {
                                                ToastMsg(t('SelectSlotToDeleteFromCard'), "bottom");
                                            }
                                        }}
                                    >
                                        <Image source={Images.icon_delete} style={AgendaStyles.iconStyle3} />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={AgendaStyles.ButtonContainer4}
                                        onPress={() => {
                                            const slotToEdit = selectedSlot?.clinicId === item.clinicId && selectedSlot?.mode === type
                                                ? selectedSlot
                                                : null;

                                            if (slotToEdit) {
                                                onEditPress({
                                                    ...slotToEdit,
                                                    location: slotToEdit.location || item.location || item.address || '', // fallback safely
                                                });
                                            } else {
                                                ToastMsg(t('SelectSlotToEditFromCard'), "bottom");
                                            }
                                        }}
                                    >
                                        <Text style={AgendaStyles.text3}>{t('Edit')}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[AgendaStyles.ButtonContainer4,{backgroundColor:Colors.lightblue6}]}
                                        onPress={() => {
                                            const slotToBlock = 
                                            selectedSlot?.clinicId === item.clinicId 
                                            && 
                                            selectedSlot?.mode === type
                                                ? selectedSlot
                                                : null;

                                            if (slotToBlock) {
                                                onBlockPress(slotToBlock); // Pass full slot info for accuracy
                                           console.log(slotToBlock)
                                            } else {
                                                ToastMsg(t('SelectSlotToBlockFromCard'), "bottom");
                                            }
                                        }}
                                    >
                                        <Text style={AgendaStyles.text4}>{t('Block')}</Text>
                                    </TouchableOpacity>
                                </View>
                            } */}
                        </View>
                    </ListingCard>
                )
            }}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ alignItems: 'center', width: '100%', }}
        />
    );
};

