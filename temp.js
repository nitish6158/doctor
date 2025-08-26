import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ImageBackground,
  Text,
} from 'react-native';
import { CustomButton } from '../../../components/button';
import { connect } from 'react-redux';
import moment from 'moment';
import {
  AddAvailabilityAction,
  getAvailabilityAction,
  BlockAvailabilityByDateAction,
  BlockAvailabilityByTimeAction,
  TeamAvailabilityListAction,
  ClearAgendaStatus,
  EditSlotAction,
  DeleteSlotAction,
  BlockAvailabilityByFutureTimeAction,
  BlockAvailabilityByTimeSlotIDAction,
  RestoreSlotAction,
  RestoreDateAction,
} from '../../../Redux/actions';
import { WindowWidth as wp } from '../../../assets';
import {
  AvailabilityModal,
  DeleteSlotModal,
  EditSlotModal,
  Loader,
  BlockAvailabilityModal,
  SuccessFailModal,
  BlockSlotModal,
  LocationWarningModal,
  CustomAlertModal,
} from '../../../components/modal';

import { useTranslation } from '../../../components/customhooks';
import { FloatingBackgroundCard } from '../../../components/card';
import { ToggleButton } from '../../../components/button';

import { AgendaStyles } from './AgendaStyles';
import { Images, Colors } from '../../../assets';

import TopBar from './components/TopBar';
import MyAvailability from './components/MyAvailability';
import TeamAvailability from './components/TeamAvailability';
import AddAvailabilitySection from './components/AddAvailabilitySection';

import { useAgendaEffects } from './components/useAgendaEffects';
import {
  formatDateDDMMYYYY,
  add15Minutes,
  updateMarkedDates,
  formatMonthYear,
  generateWeekDates,
} from './components/calendarHelpers';
import { useFocusEffect } from '@react-navigation/native';
import AppWrapper from '../../../components/AppWrapper';
import BlockAvailabilitySection from './components/BlockAvailabilitySection';
import { BlockByRangeAction } from '../../../Redux/actions/AvailabilityAction';

const MyAgenda = props => {
  const t = useTranslation();
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  const today = new Date().toISOString().split('T')[0];
  const TIME_DURATION = 15;
  // State Management
  const [bookingLimitAutoSlots, setBookingLimitAutoSlots] = useState('');
  const [autoFillStartTime, setAutoFillStartTime] = useState('');
  const [fillSlotTime, setFillSlotTime] = useState('15');
  const [autoFillEndTime, setAutoFillEndTime] = useState('');
  const [autoFillType, setAutoFillType] = useState('online');
  const [autoFillLocation, setAutoFillLocation] = useState('');
  const [autoFillLocationId, setAutoFillLocationId] = useState('');
  const [showAutoFillCard, setShowAutoFillCard] = useState(false);

  const [isLocationModalVisible, setIsLocationModalVisible] = useState(false);
  const [isMyAvailabilityTabActive, setIsMyAvailabilityTabActive] =
    useState(true);
  const [addAvailabilityInProgress, setAddAvailabilityInProgress] =
    useState(false);
  const [blockAvailabilityInProgress, setBlockAvailabilityInProgress] =
    useState(false);

  const [selectedDate, setSelectedDate] = useState(today);
  const [addAvailabilitySelectedDate, setAddAvailabilitySelectedDate] =
    useState(today);
  const [selectedDateForTeamAvailability, setSelectedDateForTeamAvailability] =
    useState(today);
  const [calendarKey, setCalendarKey] = useState(0);

  const [isRepeat, setIsRepeat] = useState(1);
  const [selectedDates, setSelectedDates] = useState([today]);
  const [markedDates, setMarkedDates] = useState({
    [today]: { selected: true, selectedColor: Colors.blue },
  });

  const [selectedExpertise, setSelectedExpertise] = useState('');
  const [selectedExpertiseForList, setSelectedExpertiseForList] = useState(
    props?.getExpertiseData?.[0] || '',
  );

  const [weekInitialized, setWeekInitialized] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedSlot, setSelectedSlot] = useState(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [removeSlotModalVisible, setRemoveSlotModalVisible] = useState(false);
  const [blockSlotModalVisible, setBlockSlotModalVisible] = useState(false);
  const [blockByTimeActive, setBlockByTimeActive] = useState(true)
  const [selectedWeekDays, setSelectedWeekDays] = useState([]);
  const [blockDate, setBlockDate] = useState(new Date())
  const [blockStartDate, setBlockStartDate] = useState('')
  const [blockEndDate, setBlockEndDate] = useState('')
  const [blockStartTime, setBlockStartTime] = useState('');
  const [blockEndTime, setBlockEndTime] = useState('');
  const [reasonForDate, setReasonForDate] = useState('');
  const [reasonForTime, setReasonForTime] = useState('');
  const [blockTimeSlotId, setBlockTimeSlotId] = useState(null);
  const [isBlockByDate, setIsBlockByDate] = useState(true);

  const formattedToday = formatDateDDMMYYYY(today);
  const [selectedBlockStartDate, setSelectedBlockStartDate] =
    useState(formattedToday);
  const [selectedBlockEndDate, setSelectedBlockEndDate] =
    useState(formattedToday);

  const [slots, setSlots] = useState([
    {
      fromTime: '',
      toTime: '',
      type: 'online',
      location: '',
      locationId: 0,
      bookingLimit: 1,
    },
  ]);

  const [clinic, setClinic] = useState({
    id: props.GlobalSelectedClinicId || 0,
    clinicName: props.GlobalSelectedClinicName || '',
  });
  const [clinicForTeam, setClinicForTeam] = useState({
    id: props.GlobalSelectedClinicId || 0,
    clinicName: props.GlobalSelectedClinicName || '',
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const [isPrevMonthDisabled, setIsPrevMonthDisabled] = useState(false);

  // Handlers
  const handleMonthChange = month => {
    const today = new Date();
    const selectedMonth = new Date(month.year, month.month - 1);

    const isBeforeCurrentMonth =
      selectedMonth.getFullYear() < today.getFullYear() ||
      (selectedMonth.getFullYear() === today.getFullYear() &&
        selectedMonth.getMonth() < today.getMonth());

    setIsPrevMonthDisabled(isBeforeCurrentMonth);
  };

  const handleAddAvailability = async () => {
    if (!selectedExpertise) {
      return showToastModal(t('PleaseSelectExpertise'));
    }
    console.log(slots);
    const now = moment();
    const dateArray = selectedDates.map(date => formatDateDDMMYYYY(date));

    const timeSlots = [];
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const slotTypeUpper = slot.type?.toUpperCase?.() || 'ONLINE';
      if (!slot.fromTime || !slot.toTime) {
        return showToastModal(t('CompleteTimeSlotsFirst'));
      }
      if (slotTypeUpper === 'OFFLINE' && !slot.location) {
        return showToastModal(t('PleaseSelectLocationForOffline'));
      }
      let bookingLimit = 1;
      if (slotTypeUpper === 'OFFLINE') {
        if (!slot.bookingLimit || !/^\d+$/.test(slot.bookingLimit)) {
          return showToastModal(t('PleaseEnterValidBookingLimit'));
        }
        const limitNum = parseInt(slot.bookingLimit, 10);
        if (limitNum < 1 || limitNum > 20) {
          return showToastModal(t('BookingLimitMustBeBetween1And99'));
        }
        bookingLimit = limitNum;
      }

      timeSlots.push({
        fromTime: slot.fromTime,
        toTime: slot.toTime,
        type: slotTypeUpper,
        location: slotTypeUpper === 'OFFLINE' ? slot.location : '',
        locationId: slotTypeUpper === 'OFFLINE' ? slot.locationId : 0,
        bookingLimit,
      });
    }

    if (!timeSlots.length) {
      return showToastModal(t('AddTimeSlotsFirst'));
    }

    for (let date of selectedDates) {
      for (let slot of timeSlots) {
        const fromDateTime = moment(
          `${date} ${slot.fromTime}`,
          'YYYY-MM-DD HH:mm',
        );
        const toDateTime = moment(`${date} ${slot.toTime}`, 'YYYY-MM-DD HH:mm');

        if (fromDateTime.isBefore(now) || toDateTime.isBefore(now)) {
          return showToastModal(
            `${t('CannotSelectPastTime')}: ${moment(date).format(
              'DD-MM-YYYY',
            )} ${slot.fromTime}`,
          );
        }
      }
    }

    const req = {
      clinicId: props.GlobalSelectedClinicId,
      doctorId: props.userId,
      repeatForWeek: isRepeat === 3 ? 1 : 0,
      dateArray,
      timeSlots,
      createdByClinic: clinic.id !== 0 ? 1 : 0,
      expertise: selectedExpertise,
      appLanguage: props.appLanguage?.toLowerCase(),
    };

    console.log(req);
    await props.AddAvailabilityAction(req);
  };

  const handleDiscard = () => {
    setAddAvailabilityInProgress(false);
    setIsRepeat(1);
    setSlots([
      { fromTime: '', toTime: '', type: 'online', location: '', locationId: 0 },
    ]);
    setReason('');
  };

  const showToastModal = msg => {
    setModalMessage(msg);
    setModalVisible(true);
  };

  const fetchMyAvailability = async () => {
    const date = formatDateDDMMYYYY(selectedDate);
    let languageType =
      props?.appLanguage?.toUpperCase() == 'FN'
        ? 'FR'
        : props?.appLanguage?.toUpperCase();
    await props.getAvailabilityAction({
      doctorId: props.userId,
      clinicId: props.GlobalSelectedClinicId,
      date,
      languageType: props.appLanguage?.toLowerCase(),
      expertise: selectedExpertiseForList,
    });
  };

  const fetchMyTeam = async () => {
    const date = formatDateDDMMYYYY(selectedDateForTeamAvailability);
    await props.TeamAvailabilityListAction({
      doctorId: props.userId,
      clinicId: clinicForTeam.id,
      date,
      appLanguage: props.appLanguage?.toLowerCase(),
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMyAvailability();
    if (props.userData?.clinicResponseList?.length > 0) {
      await fetchMyTeam();
    }
    setRefreshing(false);
  };
  const scrollToTop = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ y: 0, animated: false });
    }
  };

  const BlockDateToServer = async (req) => {
    await props.BlockByRangeAction(req)
  };


  // Effects
  useFocusEffect(
    useCallback(() => {
      setIsMyAvailabilityTabActive(true);
      setAddAvailabilityInProgress(false);
      setBlockAvailabilityInProgress(false);
      setSelectedDate(today);
      setCalendarKey(prev => prev + 1);
      setAddAvailabilitySelectedDate(today);
      setSelectedDateForTeamAvailability(today);

      setIsRepeat(1);
      setSelectedDates([today]);
      setMarkedDates({ [today]: { selected: true, selectedColor: Colors.blue } });

      setWeekInitialized(false);
      setSelectedSlot(null);
      setEditModalOpen(false);
      setRemoveSlotModalVisible(false);
      setBlockSlotModalVisible(false);

      setBlockStartTime('');
      setBlockEndTime('');
      setReason('');
      setBlockTimeSlotId(null);
      setIsBlockByDate(true);

      setSelectedBlockStartDate(formatDateDDMMYYYY(today));
      setSelectedBlockEndDate(formatDateDDMMYYYY(today));
      setSlots([
        { fromTime: '', toTime: '', type: 'online', location: '', locationId: 0 },
      ]);

      setModalVisible(false);
      setModalMessage('');
      setClinic({
        id: props.GlobalSelectedClinicId || 0,
        clinicName: props.GlobalSelectedClinicName || '',
      });
      setClinicForTeam({
        id: props.GlobalSelectedClinicId || 0,
        clinicName: props.GlobalSelectedClinicName || '',
      });

      return () => {
        // (optional) Cleanup if needed
      };
    }, [props.GlobalSelectedClinicId, props.GlobalSelectedClinicName]),
  );

  useAgendaEffects({
    locationArr: props.userData?.locationResponseList || [],
    setIsLocationModalVisible,
    isRepeat,
    addAvailabilitySelectedDate,
    setSelectedDates,
    setMarkedDates,
    setWeekInitialized,
    weekInitialized,
    isMyAvailabilityTabActive,
    fetchMyAvailability,
    selectedExpertiseForList,
    addAvailabilityInProgress,
    blockAvailabilityInProgress,
    props,
    handleDiscard,
    showToastModal,
    setBlockAvailabilityInProgress,
    selectedSlot,
    setSelectedSlot,
    setBlockStartTime,
    setBlockEndTime,
    setReason,
    setBlockTimeSlotId,
    selectedDate,
    formatedDate: formatDateDDMMYYYY,
    setSelectedBlockStartDate,
    setSelectedBlockEndDate,
    setClinic,
    clinicForTeam,
    setClinicForTeam,
    t,
    fetchMyTeam,
    setEditModalOpen,
    setRemoveSlotModalVisible,
    setBlockSlotModalVisible,
    selectedDateForTeamAvailability,
    responseCodeOfBlockAvailabilityByDate:
      props.responseCodeOfBlockAvailabilityByDate,
  });

  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={AgendaStyles.background}
        resizeMode="cover">
        <TopBar
          onBack={() => {
            if (blockAvailabilityInProgress || addAvailabilityInProgress) {
              scrollToTop()
              setBlockAvailabilityInProgress(false);
              setAddAvailabilityInProgress(false)
            } else {
              props.navigation.goBack()
            }
          }
          }
          onDiscard={handleDiscard}
          showBack={!addAvailabilityInProgress}
        />

        <View style={AgendaStyles.bottomView}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={AgendaStyles.keyBoardcontainer}>
            <ScrollView
              ref={scrollRef}

              style={AgendaStyles.scrollveiwContainer}
              contentContainerStyle={{ flexGrow: 1, paddingBottom: '50%' }}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }>
              {props.userData?.clinicResponseList?.length > 0 &&
                !addAvailabilityInProgress &&
                props.GlobalSelectedClinicId !== 0 &&
                !blockAvailabilityInProgress && (
                  <View style={AgendaStyles.componentContainer}>
                    <ToggleButton
                      isActive={isMyAvailabilityTabActive}
                      onToggle={setIsMyAvailabilityTabActive}
                      leftText={t('MyAvailability')}
                      rightText={t('TeamAvailability')}
                      width="95%"
                    />
                  </View>
                )}

              {addAvailabilityInProgress && (
                <View>
                  <Text style={AgendaStyles.availabilityStyle}>
                    {t('AddAvailability')}
                  </Text>
                </View>
              )}

              {!blockAvailabilityInProgress && (isMyAvailabilityTabActive ? (
                addAvailabilityInProgress ? (
                  <AddAvailabilitySection
                    calendarKey={calendarKey}
                    appLanguage={props.appLanguage}
                    locationArr={props.userData?.locationResponseList || []}
                    setIsLocationModalVisible={setIsLocationModalVisible}
                    GlobalSelectedClinicId={props.GlobalSelectedClinicId}
                    GlobalClinic={props.GlobalClinic}
                    addAvailabilitySelectedDate={addAvailabilitySelectedDate}
                    markedDates={markedDates}
                    isRepeat={isRepeat}
                    onRepeatChange={value => {
                      setIsRepeat(value);
                      if (value === 3) {
                        setShowAutoFillCard(false);
                        const weekDates = generateWeekDates(
                          addAvailabilitySelectedDate,
                        );
                        setSelectedDates(weekDates);
                        setMarkedDates(updateMarkedDates(weekDates));
                      } else if (value === 1) {
                        setShowAutoFillCard(false);
                        setSelectedDates([addAvailabilitySelectedDate]);
                        setMarkedDates(
                          updateMarkedDates([addAvailabilitySelectedDate]),
                        );
                      } else if (value === 4) {
                        setShowAutoFillCard(true);
                      } else if (value == 1) {
                        setShowAutoFillCard(false);
                      }
                    }}
                    handleAddAvailabilityDaySelect={day => {
                      const dateStr = day.dateString;
                      setAddAvailabilitySelectedDate(dateStr);
                      if (isRepeat === 1) {
                        setSelectedDates([dateStr]);
                        setMarkedDates(updateMarkedDates([dateStr]));
                      } else if (isRepeat === 3) {
                        const week = generateWeekDates(dateStr);
                        setSelectedDates(week);
                        setMarkedDates(updateMarkedDates(week));
                      } else {
                        setSelectedDates(prev => {
                          const updated = prev.includes(dateStr)
                            ? prev.filter(d => d !== dateStr)
                            : [...prev, dateStr];
                          setMarkedDates(updateMarkedDates(updated));
                          return updated;
                        });
                      }
                    }}
                    getExpertiseData={props.getExpertiseData}
                    handleMonthChange={handleMonthChange}
                    isPrevMonthDisabled={isPrevMonthDisabled}
                    calenderTheme={{ arrowColor: Colors.blue }}
                    clinicName={props.GlobalSelectedClinicName}
                    slots={slots}
                    setSlots={setSlots}
                    updateSlot={(index, key, value) => {
                      const updated = [...slots];
                      if (key === 'location') {
                        updated[index]['location'] = value?.address;
                        updated[index]['locationId'] = value?.id;
                      } else {
                        updated[index][key] = value;
                      }
                      setSlots(updated);
                    }}
                    add15Minutes={add15Minutes}
                    handleAddAvailability={handleAddAvailability}
                    permissions={props.permissions}
                    userData={props.userData}
                    bookingLimitAutoSlots={bookingLimitAutoSlots}
                    setBookingLimitAutoSlots={setBookingLimitAutoSlots}
                    autoFillStartTime={autoFillStartTime}
                    setAutoFillStartTime={setAutoFillStartTime}
                    inputRef={inputRef}
                    fillSlotTime={fillSlotTime}
                    setFillSlotTime={setFillSlotTime}
                    autoFillEndTime={autoFillEndTime}
                    setAutoFillEndTime={setAutoFillEndTime}
                    autoFillType={autoFillType}
                    setAutoFillType={setAutoFillType}
                    autoFillLocation={autoFillLocation}
                    setAutoFillLocation={setAutoFillLocation}
                    autoFillLocationId={autoFillLocationId}
                    setAutoFillLocationId={setAutoFillLocationId}
                    showAutoFillCard={showAutoFillCard}
                    setShowAutoFillCard={setShowAutoFillCard}
                    selectedExpertise={selectedExpertise}
                    setSelectedExpertise={setSelectedExpertise}
                    makeAutoCreateSlots={() => {
                      if (!fillSlotTime || fillSlotTime == '') {
                        return showToastModal(t('EnterDuration'));
                      }

                      const duration = parseInt(fillSlotTime, 10);
                      if (!duration || duration <= 0 || duration > 180) {
                        return showToastModal(t('PleaseEnterValidDuration'));
                      }

                      if (!autoFillStartTime || !autoFillEndTime) {
                        return showToastModal(t('PleaseSelectStartAndEndTime'));
                      }

                      let bookingLimitValue = 1;
                      if (autoFillType === 'offline') {
                        if (
                          !bookingLimitAutoSlots ||
                          !/^\d+$/.test(bookingLimitAutoSlots)
                        ) {
                          return showToastModal(
                            t('PleaseEnterValidBookingLimit'),
                          );
                        }
                        bookingLimitValue = parseInt(bookingLimitAutoSlots, 10);
                        if (bookingLimitValue < 1 || bookingLimitValue > 20) {
                          return showToastModal(
                            t('BookingLimitMustBeBetween1And99'),
                          );
                        }
                      }

                      const start = moment(autoFillStartTime, 'HH:mm');
                      const end = moment(autoFillEndTime, 'HH:mm');
                      if (!start.isBefore(end)) {
                        return showToastModal(
                          t('StartTimeMustBeBeforeEndTime'),
                        );
                      }
                      const generatedSlots = [];
                      let current = start.clone();
                      while (current.isBefore(end)) {
                        const fromTime = current.format('HH:mm');
                        const toTime = current.clone().add(duration, 'minutes');
                        if (toTime.isAfter(end)) break;
                        generatedSlots.push({
                          fromTime,
                          toTime: toTime.format('HH:mm'),
                          type: autoFillType,
                          location:
                            autoFillType === 'offline' ? autoFillLocation : '',
                          locationId:
                            autoFillType === 'offline' ? autoFillLocationId : 0,
                          bookingLimit: bookingLimitValue,
                        });
                        current = toTime;
                      }
                      if (generatedSlots.length === 0) {
                        return showToastModal(t('InvalidTimeRange'));
                      }
                      setSlots(generatedSlots);
                      showToastModal(t('SlotsCreatedSuccessfully'));
                      setShowAutoFillCard(false);
                    }}
                  />
                ) : (
                  <MyAvailability
                    loading={props.loading}
                    calendarKey={calendarKey}
                    selectedDate={selectedDate}
                    appLanguage={props.appLanguage}
                    permissions={props.permissions}
                    userId={props.userId}
                    onDaySelect={day => {
                      setSelectedDate(day.dateString);
                      setSelectedBlockStartDate(
                        formatDateDDMMYYYY(day.dateString),
                      );
                      setSelectedBlockEndDate(
                        formatDateDDMMYYYY(day.dateString),
                      );
                      setBlockStartTime('');
                      setBlockEndTime('');
                      setReason('');
                      setBlockTimeSlotId(null);
                      setSelectedSlot(null);
                      setAddAvailabilitySelectedDate(day.dateString);
                    }}
                    isPrevMonthDisabled={isPrevMonthDisabled}
                    handleMonthChange={handleMonthChange}
                    calenderTheme={{ arrowColor: Colors.blue }}
                    myAvailabilityData={props.myAvailabilityData}
                    onPressRestoreByDate={async obj => {
                      await props.RestoreDateAction(obj);
                      // console.log(obj)
                    }}
                    onDeletePress={slot => {
                      setSelectedSlot(slot);
                      setRemoveSlotModalVisible(true);
                    }}
                    onBlockPress={slot => {
                      setSelectedSlot(slot);
                      setBlockSlotModalVisible(true);
                      // console.log(slot)
                    }}
                    onEditPress={slot => {
                      setSelectedSlot(slot);
                      setEditModalOpen(true);
                    }}
                    onRestorePress={async data => {
                      await props.RestoreSlotAction(data.timeSlotId);
                    }}
                    selectedSlot={selectedSlot}
                    setSelectedSlot={setSelectedSlot}
                    onPressAddAvailability={() => {
                      setAddAvailabilityInProgress(true);
                    }}
                    onPressBlockAvailability={() =>
                      setBlockAvailabilityInProgress(true)
                    }
                    selectedExpertiseForList={selectedExpertiseForList}
                    setSelectedExpertiseForList={setSelectedExpertiseForList}
                    getExpertiseData={props.getExpertiseData}
                  />
                )
              ) : (
                <TeamAvailability
                  calendarKey={calendarKey}
                  appLanguage={props.appLanguage}
                  clinicForTeam={clinicForTeam}
                  onClinicChange={setClinicForTeam}
                  clinicOptions={props.userData?.clinicResponseList || []}
                  selectedDate={selectedDateForTeamAvailability}
                  onDaySelect={day =>
                    setSelectedDateForTeamAvailability(day.dateString)
                  }
                  isPrevMonthDisabled={isPrevMonthDisabled}
                  handleMonthChange={handleMonthChange}
                  calenderTheme={{ arrowColor: Colors.blue }}
                  teamAvailabilityList={props.teamAvailabilityListData}
                />
              ))}
              {blockAvailabilityInProgress && (
                <BlockAvailabilitySection
                  selectedWeekDays={selectedWeekDays}
                  setSelectedWeekDays={setSelectedWeekDays}
                  blockDate={blockDate}
                  setBlockDate={setBlockDate}
                  blockStartDate={blockStartDate}
                  setBlockStartDate={setBlockStartDate}
                  blockEndDate={blockEndDate}
                  setBlockEndDate={setBlockEndDate}
                  blockByTimeActive={blockByTimeActive}
                  setBlockByTimeActive={setBlockByTimeActive}
                  reason={reason}
                  reasonForDate={reasonForDate}
                  setReasonForDate={setReasonForDate}
                  reasonForTime={reasonForTime}
                  setReasonForTime={setReasonForTime}
                  setReason={setReason}
                  doctorId={props.userId}
                  GlobalSelectedClinicId={props.GlobalSelectedClinicId}
                  calendarKey={calendarKey}
                  appLanguage={props.appLanguage}
                  markedDates={markedDates}
                  handleAddAvailabilityDaySelect={day => {
                    const dateStr = day.dateString;
                    setAddAvailabilitySelectedDate(dateStr);
                    if (isRepeat === 1) {
                      setSelectedDates([dateStr]);
                      setMarkedDates(updateMarkedDates([dateStr]));
                    } else if (isRepeat === 3) {
                      const week = generateWeekDates(dateStr);
                      setSelectedDates(week);
                      setMarkedDates(updateMarkedDates(week));
                    } else {
                      setSelectedDates(prev => {
                        const updated = prev.includes(dateStr)
                          ? prev.filter(d => d !== dateStr)
                          : [...prev, dateStr];
                        setMarkedDates(updateMarkedDates(updated));
                        return updated;
                      });
                    }
                  }}
                  handleMonthChange={handleMonthChange}
                  isPrevMonthDisabled={isPrevMonthDisabled}
                  calenderTheme={{ arrowColor: Colors.blue }}
                  blockStartTime={blockStartTime}
                  setBlockStartTime={setBlockStartTime}
                  blockEndTime={blockEndTime}
                  setBlockEndTime={setBlockEndTime}
                />
              )}

            </ScrollView>

            {isMyAvailabilityTabActive && !addAvailabilityInProgress && !blockAvailabilityInProgress && (
              <>
                {props.myAvailabilityData?.onlineSlots?.length > 0 ||
                  props.myAvailabilityData?.offlineSlots?.length > 0 ? (
                  <View style={AgendaStyles.availabilityButton5}>
                    <CustomButton
                      title={t('BlockAvailability')}
                      textStyle={[
                        AgendaStyles.buttonText,
                        { color: Colors.blue },
                      ]}
                      width="48%"
                      // onPress={() => setBlockAvailabilityInProgress(true)}
                      onPress={() => {
                        if (props?.userData?.doctorStaff) {
                          if (
                            props.permissions?.['agenda']?.deleteAction === true
                          ) {
                            scrollToTop();
                            setBlockAvailabilityInProgress(true);
                          } else {
                            setAlertModalVisible(true);
                            return;
                          }
                        } else {
                          scrollToTop();
                          setBlockAvailabilityInProgress(true);
                        }
                      }}
                      backgroundColor={Colors.lightblue6}
                      // paddingVertical='0%'
                      height={(wp * 13) / 100}
                    />
                    <CustomButton
                      title={t('AddAvailability')}
                      width="48%"
                      textStyle={AgendaStyles.buttonText}
                      onPress={() => {
                        if (props?.userData?.doctorStaff) {
                          if (props.permissions?.['agenda']?.addAction === true) {
                            setAddAvailabilityInProgress(true);
                          } else {
                            setAlertModalVisible(true);
                            return;
                          }
                        } else {
                          setAddAvailabilityInProgress(true);
                        }
                      }}
                      // paddingVertical='0%'
                      height={(wp * 13) / 100}
                    />
                  </View>
                ) : (
                  <View style={AgendaStyles.availabilityButton5}>
                    <CustomButton
                      title={t('AddAvailability')}
                      width="100%"
                      textStyle={{
                        fontFamily: 'Fonts.Medium',
                        fontSize: 16,
                        color: Colors.white,
                      }}
                      onPress={() => {
                        if (props?.userData?.doctorStaff) {
                          if (props.permissions?.['agenda']?.addAction === true) {
                            setAddAvailabilityInProgress(true);
                          } else {
                            setAlertModalVisible(true);
                            return;
                          }
                        } else {
                          setAddAvailabilityInProgress(true);
                        }
                      }}
                      // paddingVertical='0%'
                      height={(wp * 13) / 100}
                    />
                  </View>
                )}
              </>
            )}
          </KeyboardAvoidingView>
        </View>

        <DeleteSlotModal
          isModalOpen={removeSlotModalVisible}
          onClose={() => {
            setRemoveSlotModalVisible(false);
            setSelectedSlot(null);
          }}
          onConfirmDelete={async slot => {
            await props.DeleteSlotAction({
              ...slot,
              doctorId: props.userId,
              clinicId: props.GlobalSelectedClinicId,
            });
            setRemoveSlotModalVisible(false);
          }}
          selectedSlot={selectedSlot}
        />

        <LocationWarningModal
          isModalOpen={isLocationModalVisible}
          onClose={() => {
            setIsLocationModalVisible(false);
          }}
          onConfirm={() => {
            props?.navigation?.navigate('LocationScreen');
            setIsLocationModalVisible(false);
          }}
        />

        <EditSlotModal
          visible={editModalOpen}
          onClose={() => {
            setEditModalOpen(false);
            setSelectedSlot(null);
          }}
          selectedSlot={selectedSlot}
          onPressUpdateSlot={async slot => {
            await props.EditSlotAction({
              ...slot,
              doctorId: props.userId,
              clinicId: props.GlobalSelectedClinicId,
            });
          }}
        />

        <SuccessFailModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          massage={modalMessage}
        />

        <CustomAlertModal
          visible={alertModalVisible}
          onClose={() => setAlertModalVisible(false)}
          heading={t('AccessDenied')}
          subheading={t('NoPermissionForThisAction')}
        />

        <Loader visible={props.loading} />
      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => ({
  userId: state.authReducer.userId,
  myAvailabilityData: state.availabilityReducer.myAvailabilityData,
  errMsg: state.availabilityReducer.errMsg,
  loading: state.availabilityReducer.loading,
  responseCodeOfAddAvailability:
    state.availabilityReducer.responseCodeOfAddAvailability,
  responseCodeOfBlockAvailabilityByDate:
    state.availabilityReducer.responseCodeOfBlockAvailabilityByDate,
  responseCodeOfBlockAvailabilityByTimeSlotId:
    state.availabilityReducer.responseCodeOfBlockAvailabilityByTimeSlotId,
  responseCodeOfEditSlot: state.availabilityReducer.responseCodeOfEditSlot,
  responseCodeOfDeleteSlot: state.availabilityReducer.responseCodeOfDeleteSlot,
  responseCodeOfRestoreSlot:
    state.availabilityReducer.responseCodeOfRestoreSlot,
  responseCodeOfRestoreDate:
    state.availabilityReducer.responseCodeOfRestoreDate,
  teamAvailabilityListData: state.availabilityReducer.teamAvailabilityListData,
  userData: state.authReducer.userData,
  GlobalSelectedClinicId: state.authReducer.selectedClinicId,
  GlobalSelectedClinicName: state.authReducer.selectedClinicName,
  GlobalClinic: state.authReducer.globalClinic,
  appLanguage: state.authReducer.appLanguage,
  getExpertiseData:
    state.expertiseReducer.getExpertiseData?.expertiseName || [],
  permissions: state.authReducer.permissions,
});

const mapDispatchToProps = {
  AddAvailabilityAction,
  getAvailabilityAction,
  BlockAvailabilityByDateAction,
  BlockAvailabilityByTimeAction,
  TeamAvailabilityListAction,
  ClearAgendaStatus,
  EditSlotAction,
  DeleteSlotAction,
  BlockAvailabilityByFutureTimeAction,
  BlockAvailabilityByTimeSlotIDAction,
  RestoreSlotAction,
  RestoreDateAction,
  BlockByRangeAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(MyAgenda);
import React, {useState, useRef, useEffect, useCallback} from 'react';
import {useFocusEffect} from '@react-navigation/native';

import {
  Image,
  ImageBackground,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  FlatList,
  Animated,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  MyAppointmentInterface,
  renderItemInterface,
} from './MyAppointmentInterface';
import {Images} from '../../../assets';
import styles from './MyAppointmentStyle';

import {Colors, Fonts} from '../../../assets';
import {
  fontScale,
  horizontalScale,
  radiusScale,
  verticalScale,
} from '../../../utility/DimensionConstant';
import {format} from 'date-fns';
import CustomTextInput from '../../../components/CustomTextinput';
import AppButton from '../../../components/CustomButton';

import {
  useMediaSelectorAndUploader,
  useTranslation,
} from '../../../components/customhooks';
import {Cameragallery, Loader} from '../../../components/modal';
import moment from 'moment';
import {connect, useDispatch} from 'react-redux';
import {AppointmentData} from '../../../Redux/actions';
import {
  AppointmentStatusChange,
  CancelAppointmentFromDoctor,
  ClearAppointmentReducer,
  JoinSubmit,
  PatientStatusChangeAction,
} from '../../../Redux/actions/AppointmentAction';
import {AddPrescription} from '../../../Redux/actions/AppointmentAction';
import {APPOINTMENT, FILE_BASE_URL} from '../../../Redux/config';

const SESSION_ID =
  '1_MX5hYjMyN2YyZS1hODZlLTRhMDQtYmZjZC0wYWM0MWM0MzFhZDJ-fjE3MjI5NDQ2Mjk4MDB-VDllWVdGOGRtUnZ2emlRcnhZMHhqcENWfn5-';
const TOKEN =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJhcHBsaWNhdGlvbl9pZCI6ImFiMzI3ZjJlLWE4NmUtNGEwNC1iZmNkLTBhYzQxYzQzMWFkMiIsImV4cCI6MTcyMzAzMTAzMiwicm9sZSI6InB1Ymxpc2hlciIsInNlc3Npb25faWQiOiIxX01YNWhZak15TjJZeVpTMWhPRFpsTFRSaE1EUXRZbVpqWkMwd1lXTTBNV00wTXpGaFpESi1makUzTWpJNU5EUTJNams0TURCLVZEbGxXVmRHT0dSdFVuWjJlbWxSY25oWk1IaHFjRU5XZm41LSIsInNjb3BlIjoic2Vzc2lvbi5jb25uZWN0IiwiaWF0IjoxNzIyOTQ0NjMyLCJqdGkiOiJmZDFmM2Y3ZC00NDZhLTQ4ZDItOGI0YS1hODI5NmU5ZjMwNjcifQ.sOmLd6htQW5s2EvBB59XQ55OB4gI2lAB4_StBu4t7SxIK2_YQ5v4dv6WQYrC0nTkxeQeS51QnCsKcoVjBF6n1gXgS9uFg3Im2vQf-MoNyAGHouf-XWC5cgwsw-M1z_S1Nnxt-PsbaYkbV2rj1DnqkSlZvWheUYJYldkvu0zJkP8j_9p7P3WQ1JwfLfmRrjyGJiTHaO3wCVWOxOIpj6WFEdIvdyN16aH6UMqozHfzjvUCsfeW-TwbmbCmsddVO6kVkaZ82R6Fb7jx7U6e-P3JBPULsnoZj17qRq-9piUnYHBpRB5gd68eKqJPk1TB-OV5psi3YWW1ra3pW8pa7vtb9g';

const MyAppointment = props => {
  const dispatch = useDispatch();
  var appId = '9d62dbe3-5323-457c-b36c-3eb32d53b86a';
  const t = useTranslation();
  const {handleImageUpload, isUploading} = useMediaSelectorAndUploader(
    uploadedUrl => {
      setUploadPicMRN(uploadedUrl);
    },
    () => setmediamodal(false),
  );
  //   const styles = FirstScreenStyle();
  const tabs = [
    {
      label: t('Upcoming'),
      status: 1,
    },
    {
      label: t('Completed'),
      status: 2,
    },
    {
      label: t('Expired'),
      status: 3,
    },
    {
      label: t('CancelledByMe'),
      status: 5,
    },
    {
      label: t('CancelledByPatient'),
      status: 4,
    },
  ];

  // type AppointmentTabs = 'Upcoming' | 'Completed' | 'Cancelled';

  const [selectedTab, setSelectedTab] = useState(tabs[0].label);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(tabs[0].status);
  const [mediamodal, setmediamodal] = useState(false);
  const [appointmentdata, setAppointmentdata] = useState(null);

  const [itemid, setItemid] = useState(null);
  const [data, setData] = useState({
    clinicId: 0,
    doctorId: 0,
    patientId: 0,
    appointmentId: '',
  });
  const [uploadPicMRN, setUploadPicMRN] = useState(null);
  const translateX = useRef(new Animated.Value(0)).current;
  const tabWidths = useRef([]);
  const tabPositions = useRef([]);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isAboutDoctorModalVisible, setIsAboutDoctorModalVisible] =
    useState(false);
  const [reasion, setReasion] = useState('');
  const isButtonVisible = (bookingDate, slotStartFrom) => {
    const sessionDateTime = moment(
      `${bookingDate} ${slotStartFrom}`,
      'YYYY-MM-DD HH:mm:ss',
    );
    const sixHoursBeforeSession = moment(sessionDateTime).subtract(6, 'hours');
    const currentTime = moment();

    return currentTime.isBefore(sixHoursBeforeSession);
  };

  const handlePatientStatusChange = (item, status) => {
    const data = {
      bookingId: item?.id,
      status: status,
    };
    props.PatientStatusChangeAction(data);
  };

  const shouldShowButton = (bookingDate, bookingTime) => {
    // Combine booking date and time into a single moment object
    const bookingDateTime = moment(
      `${bookingDate} ${bookingTime}`,
      'YYYY-MM-DD HH:mm:ss',
    );

    // Subtract 15 minutes from the booking datetime
    const timeBeforeBooking = moment(bookingDateTime).subtract(15, 'minutes');

    // Get the current moment
    const now = moment();

    // Return true if current time is after or equal to 15 minutes before booking time
    return now.isSameOrAfter(timeBeforeBooking);
  };
  const shouldDisableButton = (bookingDate, bookingTime) => {
    // Combine booking date and time into a single Date object
    const bookingDateTime = new Date(`${bookingDate}T${bookingTime}`);

    // Add 15 minutes to the appointment time
    const fifteenMinutesAfterBooking = new Date(
      bookingDateTime.getTime() + 15 * 60000,
    );

    // Get the current time
    const now = new Date();

    // Disable button if current time is AFTER 15 minutes past booking time
    return now > fifteenMinutesAfterBooking;
  };
  const handleJoinPress = (appointmentDate, appointmentTime) => {
    // Combine date and time into one moment object
    const bookingDateTime = moment(
      `${appointmentDate} ${appointmentTime}`,
      'YYYY-MM-DD HH:mm:ss',
    );
    const now = moment();

    // Check if current time is after or equal to appointment start time
    if (now.isSameOrAfter(bookingDateTime)) {
      // Time is valid → call your function or navigate
      const session = {
        sessionIdTokBox: SESSION_ID,
        tokBoxTokenPublisher: TOKEN,
        sessionRemainingTime: null,
      };
      props.navigation.navigate('VideoCall', session);
    } else {
      // Too early → show alert
      Alert.alert(
        'Too Early',
        `Session will start at ${bookingDateTime.format('hh:mm A')}`,
      );
    }
  };
  const renderAppointment = ({item}) => {
    const {bookingDate, slotStartFrom} = item;
    const bookingDateTime = bookingDate?.split('T')[0];
    const hasAppointmentData =
      item?.appointmentDate && item?.appointmentStartingTime;

    const rescheduledButtonVisible = hasAppointmentData
      ? isButtonVisible(item.appointmentDate, item.appointmentStartingTime)
      : false;

    const joinButtonVisible = hasAppointmentData
      ? shouldShowButton(item.appointmentDate, item.appointmentStartingTime)
      : false;

    const joinButtonDisable = hasAppointmentData
      ? shouldDisableButton(item.appointmentDate, item.appointmentStartingTime)
      : false;
    const timeRange = item?.appointmentTime; // assuming "01:00-01:15"
    // const [StartTime, endTime] = timeRange.split('-');
    return (
      <View style={styles.card}>
        <TouchableOpacity
          onPress={() => {
            selectedStatus == 1 && joinButtonDisable !== true
              ? props.navigation.navigate('AppointmentDetail', {
                  item: item,
                })
              : '';
          }}
          activeOpacity={selectedStatus === 1 ? 0.5 : 1}
          style={[styles.topView]}>
          <Image
            source={
              item?.patientResponse?.image && item?.patientResponse?.image != ''
                ? {uri: FILE_BASE_URL + item?.patientResponse?.image}
                : item?.patientResponse?.gender?.toLowerCase() === 'male'
                ? Images.patientMale
                : Images.patientFeMale
            }
            onError={() => setImageError(true)}
            style={styles.image}
          />
          <View style={styles.infoContainer}>
            <Text style={styles.doctor}>{item.patientResponse?.fullName}</Text>
            <Text style={styles.msgTxt}>ID{item.id}</Text>

            <View style={styles.upcoming}>
              <Text style={styles.upcomingTxt}>{item.appointmentMode}</Text>
            </View>

            <Text style={styles.time}>
              {format(Date.now(), 'yyyy-MM-dd') === item.appointmentDate
                ? 'Today'
                : item.appointmentDate}{' '}
              {' | '}{' '}
              {moment(item?.appointmentStartingTime, 'HH:mm:ss').format(
                'h:mm A',
              )}{' '}
              {item.appointmentTime}
            </Text>

            {item.appointmentType == 'Offline' && (
              <View style={styles.flexdrctnRow}>
                <Image
                  source={Images.Address}
                  resizeMode="contain"
                  style={styles.adress}
                />
                <Text style={styles.locationName}>
                  {item.doctorResponse?.address}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
        {/* <View style={styles.midLine} /> */}

        {selectedStatus == 1 && (
          <>
            <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
              {[
                {label: 'Arrived', status: 1},
                {label: 'Waiting', status: 4},
                {label: 'In Consultation', status: 3},
                {label: 'Left', status: 2},
              ].map(btn => (
                <TouchableOpacity
                  key={btn.status}
                  style={{
                    backgroundColor:
                      item?.patientStatus === btn.status
                        ? Colors.font_blue
                        : Colors.light_gray,
                    paddingVertical: 8,
                    paddingHorizontal: 7.1,
                    borderRadius: 8,
                    margin: 5,
                  }}
                  onPress={() => handlePatientStatusChange(item, btn.status)}>
                  <Text
                    style={{
                      color:
                        item?.patientStatus === btn.status
                          ? Colors.white
                          : Colors.light_black2,
                    }}>
                    {btn.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {joinButtonVisible ? (
              <>
                {item.doctorJoin === false ? (
                  <>
                    {joinButtonDisable ? (
                      <View style={styles.join}>
                        <Text style={styles.rescheduleText}>
                          {t('timeOut')}
                        </Text>
                      </View>
                    ) : (
                      <>
                        {item.appointmentType == 'Offline' ? (
                          <TouchableOpacity
                            onPress={() => {
                              //  handleJoinPress(item.appointmentDate, item.appointmentStartingTime)
                              props.navigation.navigate('AppointmentDetail', {
                                item: item,
                              });
                            }}
                            style={styles.join}>
                            <Text style={styles.rescheduleText}>
                              {t('StartConsultation')}
                            </Text>
                          </TouchableOpacity>
                        ) : (
                          <TouchableOpacity
                            onPress={() => {
                              //  handleJoinPress(item.appointmentDate, item.appointmentStartingTime)
                              // AppointmentStatus(item.id, 2);
                              JoinPatient(item);
                            }}
                            style={styles.join}>
                            <Text style={styles.rescheduleText}>
                              {t('join')}
                            </Text>
                          </TouchableOpacity>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {joinButtonDisable ? (
                      <TouchableOpacity
                        onPress={() => {
                          AppointmentStatus(item, 2);
                        }}
                        style={styles.join}>
                        <Text style={styles.rescheduleText}>
                          {t('Complete')}
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        onPress={() => {
                          const session = {
                            sessionIdTokBox: item?.sessionId,
                            tokBoxTokenPublisher: item?.doctorToken,
                            sessionRemainingTime: null,
                            apiKey: appId,
                          };
                          if (item?.appointmentMode == 'Chat') {
                            props.navigation.navigate('ChatScreen', {
                              appointmentId: item?.id,
                              currentUserId: item?.doctorResponse?.id,
                              currentUserName: item?.doctorResponse?.firstName,
                              otherUserId: item?.patientResponse?.id,
                              otherUserName: item?.patientResponse?.fullName,
                            });
                            return;
                          } else {
                            props.navigation.navigate('VideoCall', session);
                          }
                        }}
                        style={styles.join}>
                        <Text style={styles.rescheduleText}>{t('rejoin')}</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </>
            ) : (
              <>
                <View style={styles.bottomView}>
                  <TouchableOpacity
                    onPress={() => {
                      setIsFilterModalVisible(true), setItemid(item);
                    }}
                    style={[
                      styles.cancelButton,
                      {
                        width: '47%',
                      },
                    ]}>
                    <Text style={styles.cancelText}>{t('Cancel')}</Text>
                  </TouchableOpacity>
                  {/* {rescheduledButtonVisible && (
                    <TouchableOpacity style={styles.rescheduleButton}>
                      <Text style={styles.rescheduleText}>
                        {t('reschedule')}
                      </Text>
                    </TouchableOpacity>
                  )} */}
                  <TouchableOpacity
                    onPress={() => {
                      Alert.alert(t('AbleToJoinBefore15Min'));
                    }}
                    style={[
                      styles.cancelButton,
                      {
                        width: '47%',
                        backgroundColor: Colors.light_gray4,
                      },
                    ]}>
                    <Text style={[styles.cancelText, {color: Colors.white}]}>
                      {t('Join')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </>
        )}
        {selectedStatus == 2 && (
          <>
            {item?.doctorJoin === true &&
            item?.patientJoin === false &&
            item.appointmentMode !== 'Offline' ? (
              <>
                <Text style={styles.reasion}>{item?.reason}</Text>
              </>
            ) : (
              <>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '100%',
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingHorizontal: 10,
                      borderWidth: 0.5,
                      borderColor: Colors.borderColor,
                      height: verticalScale(50),
                      borderRadius: radiusScale(10),
                    }}>
                    <View style={{alignItems: 'center'}}>
                      <Text
                        style={{
                          fontFamily: Fonts.Regular,
                          fontSize: fontScale(8),
                          color: Colors.black,
                        }}>
                        {t('StartTime')}
                      </Text>
                      <Text
                        style={{
                          fontFamily: Fonts.Regular,
                          fontSize: fontScale(12),
                          color: Colors.black,
                        }}>
                        {moment(item?.joiningTime, 'HH:mm').format('h:mm A')}
                      </Text>
                    </View>
                    <Image
                      source={Images.blueArrowhorizontol}
                      resizeMode="contain"
                      style={{
                        width: horizontalScale(25),
                        height: verticalScale(25),
                        marginHorizontal: horizontalScale(10),
                      }}
                    />
                    <View style={{alignItems: 'center'}}>
                      <Text
                        style={{
                          fontFamily: Fonts.Regular,
                          fontSize: fontScale(8),
                          color: Colors.black,
                        }}>
                        {t('EndTime')}
                      </Text>
                      <Text
                        style={{
                          fontFamily: Fonts.Regular,
                          fontSize: fontScale(12),
                          color: Colors.black,
                        }}>
                        {moment(item?.endingTime, 'HH:mm').format('h:mm A')}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setmediamodal(true),
                        setData({
                          clinicId: item.clinicResponse?.id,
                          doctorId: item?.doctorResponse?.id,
                          patientId: item?.patientResponse?.id,
                          appointmentId: item.id,
                        });
                    }}
                    style={{
                      backgroundColor:
                        item?.doctorPrescription &&
                        item?.doctorPrescription != '' &&
                        item?.doctorPrescription?.toLowerCase() != 'string'
                          ? Colors.light_blue2
                          : Colors.font_blue,
                      paddingHorizontal: 10,
                      height: verticalScale(50),
                      borderRadius: radiusScale(10),
                      alignItems: 'center',
                      justifyContent: 'center',
                      // width: '45%',
                    }}
                    disabled={
                      item?.doctorPrescription &&
                      item?.doctorPrescription != '' &&
                      item?.doctorPrescription?.toLowerCase() != 'string'
                    }>
                    <Text
                      style={{
                        color:
                          item?.doctorPrescription &&
                          item?.doctorPrescription != '' &&
                          item?.doctorPrescription?.toLowerCase() != 'string'
                            ? Colors.black
                            : Colors.white,
                        fontFamily: Fonts.Medium,
                        fontSize: fontScale(12),
                      }}>
                      {item?.doctorPrescription &&
                      item?.doctorPrescription != '' &&
                      item?.doctorPrescription?.toLowerCase() != 'string'
                        ? t('PrescriptionUploaded')
                        : t('AddPrescription')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </>
        )}
        {selectedStatus === 3 && (
          <>
            {item?.doctorJoin === false && item?.patientJoin === true ? (
              <>
                <Text style={styles.reasion}>{item?.reason}</Text>
              </>
            ) : (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 10,
                  borderWidth: 0.5,
                  borderColor: Colors.borderColor,
                  height: verticalScale(50),
                  borderRadius: radiusScale(10),
                }}>
                <View style={{alignItems: 'center'}}>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(8),
                      color: '#292D32',
                    }}>
                    {t('StartTime')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(12),
                      color: '#292D32',
                    }}>
                    {moment(item?.appointmentStartingTime, 'HH:mm:ss').format(
                      'h:mm A',
                    )}
                  </Text>
                </View>
                {/* <Image
                  source={IMAGES.blueArrowhorizontol}
                  resizeMode="contain"
                  style={{
                    width: horizontalScale(25),
                    height: verticalScale(25),
                    marginHorizontal: horizontalScale(10),
                  }}
                /> */}
                <View
                  style={{
                    height: verticalScale(3),
                    backgroundColor: '#E74424',
                    width: '65%',
                  }}
                />
                <View style={{alignItems: 'center'}}>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(8),
                      color: '#E74424',
                    }}>
                    {t('ExpirationTime')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Regular,
                      fontSize: fontScale(12),
                      color: '#E74424',
                    }}>
                    {moment(item?.appointmentStartingTime, 'HH:mm:ss').format(
                      'h:mm A',
                    )}
                  </Text>
                </View>
              </View>
            )}
          </>
        )}
        {(selectedStatus === 4 || selectedStatus === 5) && (
          <>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 10,
                borderWidth: 0.5,
                borderColor: Colors.borderColor,
                height: verticalScale(50),
                borderRadius: radiusScale(10),
              }}>
              <View style={{alignItems: 'center'}}>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: fontScale(8),
                    color: '#292D32',
                  }}>
                  {t('StartTime')}
                </Text>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: fontScale(12),
                    color: '#292D32',
                  }}>
                  {moment(item?.appointmentStartingTime, 'HH:mm:ss').format(
                    'h:mm A',
                  )}
                </Text>
              </View>
              {/* <Image
                  source={IMAGES.blueArrowhorizontol}
                  resizeMode="contain"
                  style={{
                    width: horizontalScale(25),
                    height: verticalScale(25),
                    marginHorizontal: horizontalScale(10),
                  }}
                /> */}
              <View
                style={{
                  height: verticalScale(3),
                  backgroundColor: '#E74424',
                  width: '65%',
                }}
              />
              <View style={{alignItems: 'center'}}>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: fontScale(8),
                    color: '#E74424',
                  }}>
                  {t('cancelledDate')}
                </Text>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: fontScale(12),
                    color: '#E74424',
                  }}>
                  {moment(item?.updatedDate).format('DD-MM-YYYY')}
                </Text>
              </View>
            </View>

            <View>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: fontScale(12),
                  color: '#555B6C',
                  marginTop: verticalScale(10),
                }}>
                {t('CancellationReason')}
              </Text>
              <View style={styles.cancellationContainer}>
                <Text style={styles.cancellationText} numberOfLines={3}>
                  {item?.reason}
                </Text>
              </View>
            </View>
          </>
        )}
      </View>
    );
  };
  useFocusEffect(
    useCallback(() => {
      getAllAppointment();
    }, [
      selectedStatus,
      props.appointmentStatusData,
      props.responseCodeForPrescription,
      props.cancelAppointmentResponse,
      props?.patientStatusChangeResponseCode,
    ]),
  );

  const getAllAppointment = () => {
    const data = {
      pageIndex: 0,
      pageSize: 100,
      searchText: '',
      direction: 'desc',
      filterByFieldName: 'id',
      status: selectedStatus,
      doctorId: props.userId,
      patientId: 0,
      clinicId: props.GlobalSelectedClinicId,
      type: '',
      languageType: props?.appLanguage?.toLowerCase(),
    };

    props.AppointmentData(data);
    setRefreshing(false);
  };
  const RefreshControldetail = status => {
    const data = {
      pageIndex: 0,
      pageSize: 100,
      searchText: '',
      direction: 'desc',
      filterByFieldName: 'id',
      status: status,
      doctorId: props.userId,
      patientId: 0,
      clinicId: 0,
      type: '',
      languageType: props?.appLanguage?.toLowerCase(),
    };

    props.AppointmentData(data);
    setRefreshing(false);
  };
  const CancelAndRefundToPatient = async reqParam => {
    await props?.CancelAppointmentFromDoctor(reqParam);
  };
  const AppointmentStatus = (item, status, type = 'statusChange') => {
    if (status == 5 && reasion == '') {
      Alert.alert('Please enter reason for cancellation');
      return false;
    }
    console.log('item', item);

    setIsFilterModalVisible(false);
    // const data = {
    //   id: item?.id,
    //   status: status,
    //   reason: reasion ? reasion : '',
    // };
    const share = item?.fees ? item.fees / 2 : 0;
    const data = {
      bookingId: item?.id,
      status: status,
      reason: reasion ? reasion : '',
      doctorId: item?.doctorResponse?.id,
      // doctorId: item?.clinicResponse == null ? item?.doctorResponse?.id : 0,
      clinicId: item?.clinicResponse?.id != null ? item?.clinicResponse?.id : 0,
      doctorShare: item?.clinicResponse?.id == null ? share : 0,
      clinicShare: item?.clinicResponse?.id != null ? share : 0,
      adminShare: share,
    };
    if (type === 'cancel') {
      const reqParam = {
        id: item?.id,
        doctorId: item?.doctorResponse?.id,
        clinicId:
          item?.clinicResponse?.id != null ? item?.clinicResponse?.id : 0,
        patientId: item?.patientResponse?.id,
        reason: reasion ? reasion : '',
        status: 5,
        languageType: props.appLanguage?.toLowerCase(),
      };
      CancelAndRefundToPatient(reqParam);
    } else {
      props.AppointmentStatusChange(data);
    }
    setReasion('');
  };

  const handleUploadPicture = async value => {
    setmediamodal(true);
    handleImageUpload(value);
  };
  useEffect(() => {
    if (uploadPicMRN) {
      Prescription();
    }
  }, [uploadPicMRN]);
  const Prescription = () => {
    if (uploadPicMRN) {
      const requiredata = {
        id: 0,
        clinicId: data.clinicId,
        doctorId: data.doctorId,
        patientId: data.patientId,
        appointmentId: data.appointmentId,
        patientPrescription: '',
        doctorPrescription: uploadPicMRN,
      };
      props.AddPrescription(requiredata);
    }
  };
  const onRefresh = useCallback(status => {
    setRefreshing(true);
    RefreshControldetail(status);
  }, []);
  const JoinPatient = userdata => {
    const data = {
      appointmentId: userdata.id,
      fromTime: userdata.appointmentStartingTime,
      toTime: userdata.appointmentEndingTime,
      type: 'doctor',
    };

    props.JoinSubmit(data, userdata, props.navigation);
    setAppointmentdata(userdata);
    // const session = {
    //   sessionIdTokBox: userdata?.sessionId,
    //   tokBoxTokenPublisher: userdata?.token,
    //   sessionRemainingTime: null,
    // };
    // props.navigation.navigate('VideoCall', session);
  };
  // useEffect(() => {
  //   if (props.joinSubmitData?.status == 200) {
  //     const session = {
  //       sessionIdTokBox: appointmentdata?.sessionId,
  //       tokBoxTokenPublisher: appointmentdata?.token,
  //       sessionRemainingTime: null,
  //     };
  //     props.navigation.navigate('VideoCall', session);
  //     setAppointmentdata(null);
  //   }
  // }, [props.joinSubmitData]);
  const AppointmentDone = () => {
    if (props.appointmentStatusData?.data?.status == 200) {
      setTimeout(() => {
        Alert.alert('Success', props.appointmentStatusData?.data?.message);
        dispatch({
          type: APPOINTMENT.STATUS_CLEAR,
        });
      }, 10);
    }
  };
  useEffect(() => {
    AppointmentDone();
  }, [props.appointmentStatusData]);
  return (
    <ImageBackground source={Images.backgroundImage} style={styles.bg}>
      <View style={styles.mainContainer}>
        {/* <View
          style={[styles.header, { justifyContent: 'center', width: '100%' }]}>
          <Text style={styles.headerTxt}>{t('MyAppointments')}</Text>
        </View> */}
        <View
          style={[
            styles.header,
            {
              flexDirection: 'row',
              alignItems: 'center',
              width: '100%',
              justifyContent: 'flex-start',
              position: 'relative',
            },
          ]}>
          <TouchableOpacity
            style={{padding: 10}}
            onPress={() => props.navigation.goBack()}>
            <Image
              source={Images.back_Icon}
              style={{width: 17, height: 17, resizeMode: 'contain'}}
            />
          </TouchableOpacity>

          <Text style={[styles.headerTxt]}>{t('MyAppointments')}</Text>
        </View>

        <View
          // showsVerticalScrollIndicator={false}
          style={styles.subContainer}>
          <View style={styles.tabsContainer}>
            {tabs.map((tab, index) => (
              <TouchableOpacity
                key={tab.label}
                style={
                  selectedTab === tab.label
                    ? styles.slectedTab
                    : styles.unslectedTab
                }
                onPress={() => {
                  setSelectedTab(tab.label);
                  setSelectedStatus(tab.status); // new: store status
                }}>
                <Text
                  style={[
                    styles.tabs,
                    selectedTab === tab.label && styles.activeTab,
                  ]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <FlatList
            data={props.appointmentListData || []}
            keyExtractor={item => item.id}
            renderItem={renderAppointment}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={false}
            style={{marginBottom: verticalScale(50)}}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => onRefresh(selectedStatus)}
              />
            }
            ListEmptyComponent={
              <>
                {!props.loading && (
                  <View style={styles.emptyContainer}>
                    <Image
                      source={Images.appointmentNotFound}
                      style={styles.appointmentNotFoundImage}
                      resizeMode="contain"
                    />

                    <Text style={styles.emptyText}>
                      {selectedStatus == 1
                        ? t('noUpcomingAppointments')
                        : selectedStatus == 2
                        ? t('noCompletedAppointments')
                        : selectedStatus == 3
                        ? t('noExpiredAppointments')
                        : t('noCancelledAppointments')}
                    </Text>
                  </View>
                )}
              </>
            }
          />
        </View>
      </View>
      <Modal
        visible={isFilterModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setIsFilterModalVisible(false), setReasion('');
        }}>
        <View style={styles.modalContainer}>
          <TouchableOpacity
            onPress={() => {
              setIsFilterModalVisible(false), setReasion('');
            }}>
            <Image
              resizeMode="contain"
              source={Images.crossIcon}
              style={styles.cross}
            />
          </TouchableOpacity>
          <View style={styles.modalContent}>
            <Image
              resizeMode="contain"
              source={Images.cancelImage}
              style={styles.cancelImage}
            />

            <Text
              style={{
                fontSize: fontScale(29),
                color: Colors.black,
                fontFamily: Fonts.Bold,
              }}>
              {t('CancelAppointments')}
            </Text>
            <Text
              style={{
                fontSize: fontScale(16),
                color: Colors.black,
                fontFamily: Fonts.Medium,
                marginTop: verticalScale(10),
              }}>
              {t('PleaseEnterValidReasonForCancellation')}
            </Text>
            <Text
              style={{
                fontSize: fontScale(14),
                color: Colors.black,
                fontFamily: Fonts.Medium,
                alignSelf: 'flex-start',
                marginTop: verticalScale(30),
                marginBottom: verticalScale(10),
              }}>
              {t('ReasonForCancellation')}
            </Text>
            <CustomTextInput
              placeholder={t('EnterReason')}
              keyboardType="email-address"
              onChangeText={text => setReasion(text)}
              eyeicon={false}
              countrycode={undefined}
              countrycodeicon={undefined}
              required={true}
            />
            <AppButton
              style={{marginTop: verticalScale(70)}}
              title={t('CancelAppointments')}
              onPress={() => AppointmentStatus(itemid, 5, 'cancel')}
            />
          </View>
        </View>
      </Modal>
      <Modal
        visible={isAboutDoctorModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsAboutDoctorModalVisible(false)}>
        <View style={styles.modalContainer}>
          <TouchableOpacity onPress={() => setIsAboutDoctorModalVisible(false)}>
            <Image
              resizeMode="contain"
              source={Images.crossIcon}
              style={styles.cross}
            />
          </TouchableOpacity>
          <View style={styles.modalContent}>
            <Image
              resizeMode="contain"
              source={Images.doctorrating}
              style={styles.cancelImage}
            />

            <Text
              style={{
                fontSize: fontScale(29),
                color: Colors.black,
                fontFamily: Fonts.Bold,
              }}>
              {t('CancelAppointments')}
            </Text>
            <Text
              style={{
                fontSize: fontScale(16),
                color: Colors.black,
                fontFamily: Fonts.Medium,
                marginTop: verticalScale(10),
              }}>
              {t('CancelAppointments')}
            </Text>
            {/* <Text
              style={{
                fontSize: fontScale(14),
                color: Colors.fontColor,
                fontFamily: Fonts.Medium,
                alignSelf: 'flex-start',
                marginTop: verticalScale(30),
                marginBottom: verticalScale(10),
              }}>
              {LanguageSelected.reasonForCancellation[languageKey]}
            </Text>
            <CustomTextInput
              placeholder={LanguageSelected.enterReason[languageKey]}
              keyboardType="email-address"
              onChangeText={text => setReasion(text)}
              eyeicon={false}
            /> */}
            <AppButton
              style={{marginTop: verticalScale(70)}}
              title={t('CancelAppointments')}
              onPress={() => ''}
            />
          </View>
        </View>
      </Modal>
      <Cameragallery
        mediamodal={mediamodal}
        Camerapopen={() => {
          handleUploadPicture(true);
        }}
        Galleryopen={() => {
          handleUploadPicture(false);
        }}
        Canclemedia={() => {
          setmediamodal(false);
        }}
      />
      <Loader visible={props.loading || isUploading} />
      <Loader visible={isUploading} />
    </ImageBackground>
  );
};

const mapStateToProps = state => {
  return {
    userId: state.authReducer?.userId,
    appointmentListData: state.appointmentReducer?.appointmentListData,
    appointmentStatusData: state.appointmentReducer?.appointmentStatusData,
    responseCodeForPrescription:
      state.appointmentReducer?.responseCodeForPrescription,
    cancelAppointmentResponse:
      state.appointmentReducer?.cancelAppointmentResponse,
    joinSubmitData: state.appointmentReducer?.joinSubmitData,
    loading: state.appointmentReducer?.loading,
    appLanguage: state.authReducer.appLanguage,
    GlobalSelectedClinicId: state.authReducer.selectedClinicId,

    appointmentListData: state.appointmentReducer?.appointmentListData,
    getDatapatientStatusChange:
      state.appointmentReducer?.getDatapatientStatusChange,
    patientStatusChangeResponseCode:
      state.appointmentReducer?.patientStatusChangeResponseCode,
  };
};

const mapDispatchToProps = {
  AppointmentData,
  AppointmentStatusChange,
  AddPrescription,
  JoinSubmit,
  CancelAppointmentFromDoctor,
  ClearAppointmentReducer,
  PatientStatusChangeAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(MyAppointment);
