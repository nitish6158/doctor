// matching/Form.js

import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import moment from 'moment';
import { Calendar } from 'react-native-calendars';
import { MatchingStyles } from './MatchingStyles';
import { Colors } from '../../../assets';
import { useTranslation } from '../../../components/customhooks';

/* COMPONENTS */
import { CustomButton, ToggleButton } from '../../../components/button';
import {
    CustomDropdown,
    MultiSelectDropdown,
} from '../../../components/dropdown';
import { CustomDateInput, CustomTextInput } from '../../../components/input';

/* HELPERS */
import {
    toArabicNumerals,
    updateMarkedDates,
} from '../agenda/components/calendarHelpers';

import { FloatingBackgroundCard } from '../../../components/card';
import { useLanguage } from '../../../context/LanguageContext';
const Form = ({
    getJobData,
    getCitiesByCountryData,
    addMatchingAction,
    UpdateIsJobAddedAction,
    userId,
    onCancel,
}) => {
    const t = useTranslation();
    const { appLanguage } = useLanguage();

    const locale =
        appLanguage === 'AR'
            ? 'ar-EG'
            : appLanguage === 'FN'
                ? 'fr-FR'
                : 'en-US';

    /* ======================================================
       STATES
    ======================================================= */
    const today = new Date().toISOString().split('T')[0];

    const [addByRange, setAddByRange] = useState(true);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [markedDates, setMarkedDates] = useState({});
    const [calendarKey, setCalendarKey] = useState(Date.now());

    const [country, setCountry] = useState(null);
    const [address, setAddress] = useState('');
    const [profile, setProfile] = useState(null);
    const [otherProfile, setOtherProfile] = useState('');
    const [specialization, setSpecialization] = useState(null);
    const [experience, setExperience] = useState('');
    const [cities, setCities] = useState([]);
    const [jobType, setJobType] = useState(null);
    const [availabilityTypeFullDay, setavailabilityTypeFullDay] = useState(null);
    const [contractType, setContractType] = useState(null);
    const [isPrevMonthDisabled, setIsPrevMonthDisabled] = useState(false);

    /* ======================================================
       PREFILL (EDIT MODE)
    ======================================================= */

    useEffect(() => {
        if (!getJobData) return;

        setStartDate(getJobData.startDate || '');
        setEndDate(getJobData.endDate || '');
        setCountry(getJobData.country || null);
        setAddress(getJobData.address || '');
        setProfile(getJobData.profile || null);
        setOtherProfile(getJobData.otherProfile || '');
        setSpecialization(getJobData.specialization || null);
        setExperience(getJobData.experience || '');
        setCities(getJobData.cities || []);
        setJobType(getJobData.jobType || null);
        setavailabilityTypeFullDay(getJobData.availabilityType || null);
        setContractType(getJobData.contractType || null);

        if (getJobData.selectedDates?.length) {
            setAddByRange(false);
            setMarkedDates(updateMarkedDates(getJobData.selectedDates));
        }
    }, [getJobData]);

    /* ======================================================
       CALENDAR HANDLERS
    ======================================================= */

    const handleAddAvailabilityDaySelect = day => {
        const dateStr = day.dateString;
        const updated = { ...markedDates };

        if (updated[dateStr]) {
            delete updated[dateStr];
        } else {
            updated[dateStr] = {
                selected: true,
                selectedColor: Colors.blue,
            };
        }
        setMarkedDates(updated);
    };

    /* ======================================================
       VALIDATION
    ======================================================= */

    const isValid = () => {
        if (addByRange && (!startDate || !endDate)) return false;
        if (!addByRange && Object.keys(markedDates).length === 0) return false;
        if (!country) return false;
        if (!address) return false;
        if (!profile) return false;
        if (
            (profile === 'Other' ||
                profile === 'أخرى' ||
                profile === 'Autre') &&
            !otherProfile
        )
            return false;
        if (!specialization) return false;
        if (!experience) return false;
        if (!cities.length) return false;
        if (!jobType) return false;
        if (!availabilityTypeFullDay) return false;
        if (!contractType) return false;
        return true;
    };

    /* ======================================================
       SUBMIT
    ======================================================= */

    const handleAddmatching = () => {
        if (!isValid()) return;

        const payload = {
            doctorId: userId,
            country,
            address,
            profile,
            otherProfile,
            specialization,
            experience,
            cities,
            jobType,
            availabilityType: availabilityTypeFullDay,
            contractType,
            startDate: addByRange ? startDate : null,
            endDate: addByRange ? endDate : null,
            selectedDates: !addByRange
                ? Object.keys(markedDates)
                : [],
            languageType: appLanguage,
        };

        addMatchingAction(payload, () => {
            UpdateIsJobAddedAction(1);
            onCancel();
        });
    };

    const handleMonthChange = month => {
        const today = new Date();
        const selectedMonth = new Date(month.year, month.month - 1);

        const isBeforeCurrentMonth =
            selectedMonth.getFullYear() < today.getFullYear() ||
            (selectedMonth.getFullYear() === today.getFullYear() &&
                selectedMonth.getMonth() < today.getMonth());

        setIsPrevMonthDisabled(isBeforeCurrentMonth);
    };

    const renderHeader = date => {
        const options = { month: 'long', year: 'numeric' };
        return (
            <Text style={MatchingStyles.monthName}>
                {new Date(date).toLocaleDateString(locale, options)}
            </Text>
        );
    };

    const renderArrow = direction => {
        const isRTL = appLanguage === 'AR';
        const symbol = direction === 'left' ? '<<' : '>>';
        const visual = isRTL ? (direction === 'left' ? '>>' : '<<') : symbol;
        const alignStyle = {
            transform: [{ scaleX: isRTL ? -1 : 1 }],
            fontSize: 20,
            paddingHorizontal: 10,
        };
        return <Text style={[MatchingStyles.arrow, alignStyle]}>{visual}</Text>;
    };


    return (
        <FloatingBackgroundCard
            customStyles={{
                maxHeight: '85%',
                paddingVertical: '3%',
                marginTop: "auto",
            }}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View
                    style={[
                        MatchingStyles.formContainer,
                        { alignSelf: 'center' },
                    ]}
                >

                    {/* RANGE / DATE TOGGLE */}
                    <ToggleButton
                        isActive={addByRange}
                        onToggle={setAddByRange}
                        leftText={t('Range')}
                        rightText={t('Date')}
                        width="100%"
                    />

                    {/* RANGE MODE */}
                    {addByRange ? (
                        <View style={MatchingStyles.periodCont}>
                            <Text style={MatchingStyles.headingPeriod}>
                                {t('AvailabilityPeriod')}
                                <Text style={MatchingStyles.headingPeriod2}>*</Text>
                            </Text>

                            <View style={MatchingStyles.startEndDateContainer}>
                                <CustomDateInput
                                    placeholder={t('FromDate')}
                                    value={startDate}
                                    minimumDate={new Date()}
                                    onDateChange={d =>
                                        setStartDate(
                                            d
                                                ? moment(d, 'DD-MM-YYYY').format(
                                                    'YYYY-MM-DD',
                                                )
                                                : '',
                                        )
                                    }
                                />
                                <CustomDateInput
                                    placeholder={t('ToDate')}
                                    value={endDate}
                                    minimumDate={
                                        startDate
                                            ? moment(startDate).toDate()
                                            : new Date()
                                    }
                                    onDateChange={d =>
                                        setEndDate(
                                            d
                                                ? moment(d, 'DD-MM-YYYY').format(
                                                    'YYYY-MM-DD',
                                                )
                                                : '',
                                        )
                                    }
                                />
                            </View>
                        </View>
                    ) : (
                        <Calendar
                            key={calendarKey}
                            style={[
                                MatchingStyles.calenderStyle,
                                { width: '100%' },
                            ]}
                            theme={{ arrowColor: Colors.blue }}
                            onMonthChange={handleMonthChange}
                            current={today}
                            onDayPress={handleAddAvailabilityDaySelect}
                            markedDates={markedDates}
                            renderHeader={renderHeader}
                            renderArrow={renderArrow}
                            minDate={new Date().toISOString().split('T')[0]}
                            maxDate={endDate || undefined}
                            disableArrowLeft={isPrevMonthDisabled}
                            dayComponent={({ date, state }) => {
                                const isArabic = appLanguage === 'AR';
                                const dayNumber = isArabic
                                    ? toArabicNumerals(date.day)
                                    : date.day;

                                const dateStr = date.dateString;
                                const isSelected = markedDates[dateStr]?.selected;
                                const isToday =
                                    dateStr === new Date().toISOString().split('T')[0];
                                const isDisabled = state === 'disabled';

                                const bgColor = isSelected
                                    ? Colors.blue
                                    : isToday
                                        ? Colors.lightblue6
                                        : 'transparent';

                                const textColor =
                                    isSelected || isToday
                                        ? 'white'
                                        : isDisabled
                                            ? 'gray'
                                            : 'black';

                                return (
                                    <TouchableOpacity
                                        onPress={() => handleAddAvailabilityDaySelect(date)}
                                        style={{
                                            backgroundColor: bgColor,
                                            borderRadius: 20,
                                            padding: 6,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            width: 40,
                                            height: 40,
                                        }}
                                    >
                                        <Text
                                            style={{
                                                color: textColor,
                                                fontWeight: 'bold',
                                            }}
                                        >
                                            {dayNumber}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            }}
                        />

                    )}

                    {/* COUNTRY */}
                    <CustomDropdown
                        heading={t('SelectCountry')}
                        selectedValue={country}
                        onValueChange={setCountry}
                        required
                        width='100%'
                    />

                    {/* ADDRESS */}
                    <CustomTextInput
                        heading={t('Address')}
                        value={address}
                        onChangeText={setAddress}
                        required
                        width='100%'
                    />

                    {/* PROFILE */}
                    <CustomDropdown
                        heading={t('SelectProfile')}
                        selectedValue={profile}
                        onValueChange={setProfile}
                        required
                        width='100%'
                    />

                    {(profile === 'Other' ||
                        profile === 'أخرى' ||
                        profile === 'Autre') && (
                            <CustomTextInput
                                heading={t('ProfileName')}
                                value={otherProfile}
                                onChangeText={setOtherProfile}
                                required
                                width='100%'
                            />
                        )}

                    {/* SPECIALIZATION */}
                    <CustomDropdown
                        heading={t('Specialization')}
                        selectedValue={specialization}
                        onValueChange={setSpecialization}
                        required
                        width='100%'
                    />

                    {/* EXPERIENCE */}
                    <CustomTextInput
                        heading={t('Experience')}
                        value={experience}
                        onChangeText={setExperience}
                        keyboardType="numeric"
                        required
                        width='100%'
                    />

                    {/* CITIES */}
                    <MultiSelectDropdown
                        heading={t('ChoosePreferredCities')}
                        options={getCitiesByCountryData || []}
                        selectedItems={cities}
                        onSelectionChange={setCities}
                        required
                        width='100%'
                    />

                    {/* JOB TYPE */}
                    <CustomDropdown
                        heading={t('SelectJobType')}
                        selectedValue={jobType}
                        onValueChange={setJobType}
                        required
                        width='100%'
                    />

                    {/* AVAILABILITY TYPE */}
                    <CustomDropdown
                        heading={t('SelectAvailabilityType')}
                        selectedValue={availabilityTypeFullDay}
                        onValueChange={setavailabilityTypeFullDay}
                        required
                        width='100%'
                    />

                    {/* CONTRACT TYPE */}
                    <CustomDropdown
                        heading={t('ContractType')}
                        selectedValue={contractType}
                        onValueChange={setContractType}
                        required
                        width='100%'
                    />

                    {/* SUBMIT */}
                    <CustomButton
                        title={t('Done') }
                        width="100%"
                        marginVertical="7%"
                        onPress={handleAddmatching}
                        disabled={!isValid()}
                    />
                </View>
            </ScrollView>
        </FloatingBackgroundCard>
    );
};

export default Form;
