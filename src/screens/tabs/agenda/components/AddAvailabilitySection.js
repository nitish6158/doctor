import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  TextInput,
  Pressable,
} from 'react-native';
import { LocaleConfig } from 'react-native-calendars';
import { Calendar } from 'react-native-calendars';
import { AgendaStyles } from '../AgendaStyles';
import { Images, Colors } from '../../../../assets';
import { CustomButton } from '../../../../components/button';
import { ListingCard } from '../../../../components/card';
import { CustomTextInput, TimePicker } from '../../../../components/input';
import { useTranslation } from '../../../../components/customhooks';
import { CustomDropdown, MultiSelectDropdown } from '../../../../components/dropdown';
import { toArabicNumerals } from './calendarHelpers';
import { useLanguage } from '../../../../context/LanguageContext';
const AddAvailabilitySection = ({
  appLanguage,
  calendarKey,
  locationArr,
  setIsLocationModalVisible,
  GlobalSelectedClinicId,
  GlobalClinic,
  addAvailabilitySelectedDate,
  autoFillStartTime,
  setIsExpertiseModalVisible,
  isOnlineConsultWarningModalVisible,
  setIsOnlineConsultWarningModalVisible,
  headingForOnlineModal,
  setHeadingForOnlineModal,
  subHeadingForOnlineModal,
  setSubHeadingForOnlineModal,
  inputRef,
  fillSlotTime,
  setFillSlotTime,
  setAutoFillStartTime,
  autoFillEndTime,
  setAutoFillEndTime,
  showAutoFillCard,
  setShowAutoFillCard,
  autoFillType,
  setAutoFillType,
  autoFillLocation,
  setAutoFillLocation,
  autoFillLocationId,
  setAutoFillLocationId,
  makeAutoCreateSlots,
  markedDates,
  isRepeat,
  onRepeatChange,
  handleAddAvailabilityDaySelect,
  handleMonthChange,
  isPrevMonthDisabled,
  calenderTheme,
  clinicName,
  slots,
  setSlots,
  updateSlot,
  bookingLimitAutoSlots,
  setBookingLimitAutoSlots,
  add15Minutes,
  handleAddAvailability,
  getExpertiseData = [],
  selectedExpertise,
  setSelectedExpertise,
  userData,
  selectedExpertiseColor,
  setSelectedExpertiseColor,
}) => {
  const t = useTranslation();
  const usedExpertiseSet = React.useMemo(() => {
    const set = new Set();

    (locationArr || []).forEach(loc => {
      (loc.expertiseName || []).forEach(exp => {
        if (exp?.expertiseName) {
          set.add(exp.expertiseName.trim().toLowerCase());
        }
      });
    });

    return set;
  }, [locationArr]);
  const filterValidExpertise = selectedArray => {
    if (!Array.isArray(selectedArray)) return [];

    return selectedArray.filter(exp =>
      usedExpertiseSet.has(
        exp.expertiseName?.trim().toLowerCase(),
      ),
    );
  };

  const hasUnusedExpertise = selectedArray => {
    if (!Array.isArray(selectedArray)) return false;

    return selectedArray.some(
      exp =>
        !usedExpertiseSet.has(
          exp.expertiseName?.trim().toLowerCase(),
        ),
    );
  };

  const locale =
    appLanguage === 'AR' ? 'ar-EG' : appLanguage === 'FN' ? 'fr-FR' : 'en-US';
  const renderHeader = date => {
    const options = { month: 'long', year: 'numeric' };
    return (
      <Text style={AgendaStyles.monthName}>
        {new Date(date).toLocaleDateString(locale, options)}
      </Text>
    );
  };

  // inside AddAvailabilitySection
  const filteredLocations = React.useMemo(() => {
    if (!selectedExpertise) return locationArr; // show all if nothing selected
    if (selectedExpertise == [""]) return locationArr;

    return locationArr.filter(loc => {
      if (!loc.expertiseName || loc.expertiseName.length === 0) {
        return false; // skip if no expertise is linked
      }
      return loc.expertiseName.some(
        exp => exp.expertiseName === selectedExpertise,
      );
    });
  }, [selectedExpertise, locationArr]);

  const renderArrow = direction => {
    const isRTL = appLanguage === 'AR';
    const symbol = direction === 'left' ? '<<' : '>>';
    const visual = isRTL ? (direction === 'left' ? '>>' : '<<') : symbol;
    const alignStyle = {
      transform: [{ scaleX: isRTL ? -1 : 1 }],
      fontSize: 20,
      paddingHorizontal: 10,
    };
    return <Text style={[AgendaStyles.arrow, alignStyle]}>{visual}</Text>;
  };

  useEffect(() => {
    LocaleConfig.defaultLocale = appLanguage;
  }, [appLanguage]);

  return (
    <>
      <View
        style={{
          width: '100%',
          direction: appLanguage === 'AR' ? 'rtl' : 'ltr',
        }}>
        {/* <Calendar
          style={AgendaStyles.calenderStyle}
          theme={calenderTheme}
          onMonthChange={handleMonthChange}
          current={addAvailabilitySelectedDate}
          onDayPress={handleAddAvailabilityDaySelect}
          markedDates={markedDates}
          key={calendarKey}
          renderHeader={renderHeader}
          renderArrow={renderArrow}
          minDate={new Date().toISOString().split('T')[0]}
          disableArrowLeft={isPrevMonthDisabled}
        /> */}
        <Calendar
          key={calendarKey}
          style={AgendaStyles.calenderStyle}
          theme={calenderTheme}
          onMonthChange={handleMonthChange}
          current={addAvailabilitySelectedDate}
          onDayPress={handleAddAvailabilityDaySelect}
          markedDates={markedDates}
          renderHeader={renderHeader}
          renderArrow={renderArrow}
          minDate={new Date().toISOString().split('T')[0]}
          disableArrowLeft={isPrevMonthDisabled}
          dayComponent={({ date, state }) => {
            const isArabic = appLanguage === 'AR';
            const dayNumber = isArabic ? toArabicNumerals(date.day) : date.day;

            const dateStr = date.dateString;
            const isSelected = markedDates[dateStr]?.selected;
            const isToday = dateStr === new Date().toISOString().split('T')[0];

            const isDisabled = state === 'disabled';
            const isActiveDay = isSelected
              ? Colors.blue
              : isToday
                ? Colors.lightblue6
                : 'transparent';
            const textColor =
              isSelected || isToday ? 'white' : isDisabled ? 'gray' : 'black';

            return (
              <TouchableOpacity
                onPress={() => {
                  const today = new Date().toISOString().split('T')[0];
                  if (dateStr >= today) {
                    handleAddAvailabilityDaySelect(date);
                  }
                }}
                style={{
                  backgroundColor: isActiveDay,
                  borderRadius: 20,
                  padding: 6,
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                }}>
                <Text
                  style={{
                    color: textColor,
                    fontWeight: 'bold',
                  }}>
                  {dayNumber}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>
      {userData?.clinicResponseList?.length > 0 && (
        <View style={AgendaStyles.dropdownButton}>
          <View style={AgendaStyles.dropsownTextContainer}>
            <Image
              source={Images.icon_select_contry_deactive}
              style={AgendaStyles.icon}
            />
            <Text style={AgendaStyles.dropdownText}>{clinicName}</Text>
          </View>
        </View>
      )}
      <View style={AgendaStyles.heading3}>
        <Text style={[AgendaStyles.slotText2, { marginBottom: '2.5%' }]}>{t('SelectRepeat')}</Text>
        <View style={AgendaStyles.modeContainer}>
          {['NoRepeat', 'Date', 'Week'].map((label, index) => {
            const repeatValue = index + 1;
            return (
              <TouchableOpacity
                key={label}
                style={[
                  AgendaStyles.modeButton2,
                  {
                    backgroundColor:
                      isRepeat === repeatValue ? Colors.blue : Colors.white,
                    marginLeft: index === 0 ? 0 : '2%',
                  },
                ]}
                onPress={() => {
                  onRepeatChange(repeatValue);
                }}>
                <Text
                  style={[
                    AgendaStyles.modeText2,
                    {
                      color:
                        isRepeat === repeatValue ? Colors.white : Colors.blue,
                    },
                  ]}>
                  {t(label)}
                </Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            style={[
              AgendaStyles.modeButton2,
              {
                backgroundColor: showAutoFillCard ? Colors.blue : Colors.white,
                marginTop: '2%',
              },
            ]}
            onPress={() => {
              setShowAutoFillCard(!showAutoFillCard);
            }}>
            <Text
              style={[
                AgendaStyles.modeText2,
                {
                  color: showAutoFillCard ? Colors.white : Colors.blue,
                },
              ]}>
              {t('FillSlots')}
            </Text>
          </TouchableOpacity>
        </View>
        {/* <CustomDropdown
          heading={t('Expertise')}
          placeholder={t('Select')}
          selectedValue={selectedExpertise}
          onValueChange={item => setSelectedExpertise(item)}
          options={getExpertiseData.map(item => item.expertiseName)} // ✅ inline mapping
          width="95%"
          type="expertise"
          required={true}
          containerstyle={{
            marginTop: '5%',
          }}
        /> */}
        {getExpertiseData && getExpertiseData?.length > 0 && (
          <>
            {/* <CustomDropdown
              heading={t('Expertise')}
              placeholder={t('Select')}
              selectedValue={selectedExpertise} // show name in dropdown
              onValueChange={item => {
                setSelectedExpertise(item.expertiseName); // full object
                setSelectedExpertiseColor(item.color); // parallel color state
              }}
              options={getExpertiseData} // pass full objects, not just names
              width="95%"
              type="expertise"
              required={true}
              containerstyle={{marginTop: '5%'}}
            /> */}
            <MultiSelectDropdown
              heading={t('Expertise')}
              placeholder={t('Select')}
              options={getExpertiseData || []}
              selectedItems={selectedExpertise}
              onSelectionChange={selectedArray => {
                // const hasInvalid = hasUnusedExpertise(selectedArray);

                // if (hasInvalid) {
                //   const validExpertise = filterValidExpertise(selectedArray);
                //   setSelectedExpertise(validExpertise);
                //   setIsExpertiseModalVisible(true);
                // } else {
                //   setSelectedExpertise(selectedArray);
                // }

                setSelectedExpertise(selectedArray);

              }}

              required={true}
              width="95%"
              type="expertise"
              containerStyle={{
                marginTop: '5%',
                // padding:'2%',
              }}
            />
          </>
        )}
      </View>
      {showAutoFillCard ? (
        <>
          <View style={AgendaStyles.heading2}>
            <Text style={AgendaStyles.slotText2}>{t('SelectTimeRange')}</Text>
            <Pressable
              onPress={() => inputRef.current?.focus()}
              style={AgendaStyles.inputWrapper}>
              <TextInput
                ref={inputRef}
                value={fillSlotTime}
                onChangeText={text => {
                  if (/^\d*$/.test(text)) {
                    setFillSlotTime(text);
                  }
                }}
                maxLength={2}
                keyboardType="number-pad"
                style={[
                  AgendaStyles.inputWithSuffix,
                  { paddingRight: 30, paddingLeft: 10 },
                ]}
              />

              {/* Custom placeholder that works like a real one */}
              {fillSlotTime === '' && (
                <Text
                  style={{
                    position: 'absolute',
                    textAlign: 'center',
                    width: '100%',
                    fontSize: 15,
                    color: Colors.blue,
                    top: '50%',
                    transform: [{ translateY: -10 }],
                  }}
                  pointerEvents="none"
                >
                </Text>
              )}

              {fillSlotTime !== '' && (
                <Text style={AgendaStyles.suffixText}>{t('min')}</Text>
              )}
            </Pressable>
          </View>
          <ListingCard customStyles={{ width: '95%', alignSelf: 'center' }}>
            <View style={AgendaStyles.cardContainer}>
              <View style={AgendaStyles.modeContainer}>
                {['offline', 'online'].map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      AgendaStyles.modeButton,
                      {
                        backgroundColor:
                          autoFillType === type ? Colors.blue : Colors.white,
                      },
                    ]}
                    onPress={() => {
                      if (userData?.isOnlineVerified == 0) {
                        setHeadingForOnlineModal(t('onlinemodalheading'));
                        setSubHeadingForOnlineModal(t('onlinemodalsubheading'));
                        setIsOnlineConsultWarningModalVisible(true)
                      } else if (userData?.isOnlineVerified == 1) {
                        setHeadingForOnlineModal(t('verificationSubmittedModalheading'));
                        setSubHeadingForOnlineModal(t('verificationSubmittedModalsubheading'));
                        setIsOnlineConsultWarningModalVisible(true)
                      } else if (userData?.isOnlineVerified == 3) {
                        setHeadingForOnlineModal(t('verificationNotApproved'));
                        setSubHeadingForOnlineModal(userData?.onlineVerificationRemark);
                        setIsOnlineConsultWarningModalVisible(true)
                      } else {
                        if (
                          type == 'offline' &&
                          GlobalSelectedClinicId == 0 &&
                          (!locationArr || locationArr?.length == 0)
                        ) {
                          setIsLocationModalVisible(true);
                          return;
                        } else if (
                          type == 'offline' &&
                          GlobalSelectedClinicId !== 0
                        ) {
                          setAutoFillType(type);
                          setAutoFillLocation(GlobalClinic?.address);
                          setAutoFillLocationId(0);
                          return;
                        }
                        setAutoFillType(type);
                        setAutoFillLocation('');
                        setAutoFillLocationId(0);
                      }
                    }}>
                    <Text
                      style={[
                        AgendaStyles.modeText,
                        {
                          color:
                            autoFillType === type ? Colors.white : Colors.blue,
                        },
                      ]}>
                      {t(type.charAt(0).toUpperCase() + type.slice(1))}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={AgendaStyles.slotContainer}>
                <TimePicker
                  value={autoFillStartTime}
                  onChange={time => {
                    setAutoFillStartTime(time);
                  }}
                  label={t('StartTime')}
                  disablePastTime={true}
                  selectedDate={addAvailabilitySelectedDate}
                />

                <TimePicker
                  value={autoFillEndTime}
                  onChange={time => {
                    setAutoFillEndTime(time);
                  }}
                  label={t('EndTime')}
                  minTime={autoFillStartTime}
                  disablePastTime={true}
                  selectedDate={addAvailabilitySelectedDate}
                />
              </View>
              {autoFillType == 'offline' && (
                <CustomTextInput
                  heading={t('BookingLimit')}
                  placeholder={t('Enter')}
                  value={bookingLimitAutoSlots}
                  onChangeText={item => {
                    if (/^\d*$/.test(item) && item.length <= 2) {
                      setBookingLimitAutoSlots(item);
                    }
                  }}
                  type="text"
                  width="100%"
                  required={true}
                  icon={false}
                  maxLength={2}
                  keyboardType="number-pad"
                />
              )}
              {autoFillType === 'offline' && GlobalSelectedClinicId == 0 && (
                <View style={AgendaStyles.addressContainer4}>
                  <CustomDropdown
                    heading={t('Address')}
                    placeholder={t('Select')}
                    selectedValue={autoFillLocation}
                    onValueChange={item => {
                      setAutoFillLocation(item?.address);
                      setAutoFillLocationId(item.id);
                    }}
                    // options={filteredLocations} // ✅ filtered list
                    options={locationArr} // ✅ filtered list
                    width="100%"
                    type="location"
                    required={true}
                    iconInable={GlobalSelectedClinicId == 0}
                    editable={GlobalSelectedClinicId == 0}
                  />
                </View>
              )}
            </View>
          </ListingCard>

          <View style={AgendaStyles.availabilityButton2}>
            <CustomButton
              title={t('CreateSlots')}
              width="95%"
              onPress={makeAutoCreateSlots}
            />
          </View>
        </>
      ) : (
        <>
          <View style={AgendaStyles.heading2}>
            <Text style={AgendaStyles.slotText2}>{t('TimeSlot')}</Text>
            <TouchableOpacity
              onPress={() => {
                setSlots([
                  ...slots,
                  {
                    fromTime: '',
                    toTime: '',
                    type: 'offline',
                    location: '',
                    locationId: 0,
                  },
                ]);
              }}>
              <Image source={Images.icon_plus} style={AgendaStyles.iconStyle} />
            </TouchableOpacity>
          </View>

          <View style={{ width: '100%', alignItems: 'center' }}>
            {slots.map((slot, index) => (
              <ListingCard key={index} customStyles={{ width: '95%' }}>
                <View style={AgendaStyles.cardContainer}>
                  <View style={AgendaStyles.heading}>
                    <Text style={AgendaStyles.slotText}>{`${t('TimeSlot')} ${index + 1
                      }`}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        const updated = [...slots];
                        updated.splice(index, 1);
                        setSlots(updated);
                      }}>
                      <Image
                        source={Images.icon_delete}
                        style={AgendaStyles.iconStyle}
                      />
                    </TouchableOpacity>
                  </View>

                  <View style={AgendaStyles.modeContainer}>
                    {['offline', 'online'].map(type => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          AgendaStyles.modeButton,
                          {
                            backgroundColor:
                              slot.type === type ? Colors.blue : Colors.white,
                          },
                          type === 'offline' && { marginHorizontal: 0 },
                        ]}
                        onPress={() => {

                          if (userData?.isOnlineVerified == 0) {
                            setHeadingForOnlineModal(t('onlinemodalheading'));
                            setSubHeadingForOnlineModal(t('onlinemodalsubheading'));
                            setIsOnlineConsultWarningModalVisible(true)
                          } else if (userData?.isOnlineVerified == 1) {
                            setHeadingForOnlineModal(t('verificationSubmittedModalheading'));
                            setSubHeadingForOnlineModal(t('verificationSubmittedModalsubheading'));
                            setIsOnlineConsultWarningModalVisible(true)
                          } else if (userData?.isOnlineVerified == 3) {
                            setHeadingForOnlineModal(t('verificationNotApproved'));
                            setSubHeadingForOnlineModal(userData?.onlineVerificationRemark);
                            setIsOnlineConsultWarningModalVisible(true)
                          } else {
                            if (
                              type == 'offline' &&
                              GlobalSelectedClinicId == 0 &&
                              (!locationArr || locationArr?.length == 0)
                            ) {
                              setIsLocationModalVisible(true);
                              return;
                            } else if (
                              type == 'offline' &&
                              GlobalSelectedClinicId !== 0
                            ) {
                              updateSlot(index, 'type', type);
                              updateSlot(index, 'location', {
                                id: 0,
                                locationName: '',
                                buildingName: '',
                                address: GlobalClinic?.address,
                              });
                              return;
                            }
                            updateSlot(index, 'type', type);
                            updateSlot(index, 'location', {
                              id: 0,
                              locationName: '',
                              buildingName: '',
                              address: '',
                            });
                          }
                        }}>
                        <Text
                          style={[
                            AgendaStyles.modeText,
                            {
                              color:
                                slot.type === type ? Colors.white : Colors.blue,
                            },
                          ]}>
                          {t(type.charAt(0).toUpperCase() + type.slice(1))}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View style={AgendaStyles.slotContainer}>
                    <TimePicker
                      value={slot.fromTime}
                      onChange={time => {
                        updateSlot(index, 'fromTime', time);
                        const calculatedToTime = add15Minutes(time);
                        updateSlot(index, 'toTime', calculatedToTime);
                      }}
                      label={t('FromTime')}
                      disablePastTime={true}
                      selectedDate={addAvailabilitySelectedDate}
                    />

                    <TimePicker
                      value={slot.toTime}
                      onChange={time => updateSlot(index, 'toTime', time)}
                      label={t('ToTime')}
                      minTime={slot.fromTime}
                      disablePastTime={true}
                      selectedDate={addAvailabilitySelectedDate}
                    />
                  </View>

                  {slot.type === 'offline' && (
                    <View style={AgendaStyles.addressContainer4}>
                      <CustomTextInput
                        heading={t('BookingLimit')}
                        placeholder={t('Enter')}
                        value={
                          slot.bookingLimit != null
                            ? String(slot.bookingLimit)
                            : ''
                        }
                        onChangeText={item => {
                          if (/^\d*$/.test(item) && item.length <= 2) {
                            updateSlot(index, 'bookingLimit', item);
                          }
                        }}
                        type="text"
                        width="100%"
                        required={true}
                        icon={false}
                        maxLength={2}
                        keyboardType="number-pad"
                      />
                      { GlobalSelectedClinicId == 0 && 
                        <CustomDropdown
                          heading={t('Address')}
                          placeholder={t('Select')}
                          selectedValue={slot.location}
                          onValueChange={item =>
                            updateSlot(index, 'location', item)
                          }
                          // options={filteredLocations} // ✅ filtered list
                          options={locationArr} // ✅ filtered list
                          width="100%"
                          type="location"
                          required={true}
                          iconInable={GlobalSelectedClinicId == 0}
                          editable={GlobalSelectedClinicId == 0}
                        />
                      }
                    </View>
                  )}
                </View>
              </ListingCard>
            ))}
          </View>

          <View style={AgendaStyles.availabilityButton2}>
            <CustomButton
              title={t('AddAvailability')}
              width="95%"
              onPress={handleAddAvailability}
            />
          </View>
        </>
      )}
    </>
  );
};

export default AddAvailabilitySection;
