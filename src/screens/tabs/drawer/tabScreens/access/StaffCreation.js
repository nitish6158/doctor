import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  Modal,
  TouchableOpacity,
} from 'react-native';
import {Images, WindowWidth as wp, Colors, Fonts} from '../../../../../assets';
import {useTranslation} from '../../../../../components/customhooks';
import {CustomTextInput} from '../../../../../components/input';
import {MobileNumberInput} from '../../../../../components/input';
import {CustomDropdown} from '../../../../../components/dropdown';
import {CustomButton} from '../../../../../components/button';
const StaffCreation = ({
  fullName,
  setFullName,
  email,
  setEmail,
  phone,
  setPhone,
  selectedCode,
  setSelectedCode,
  countryArr,
  password,
  setPassword,
  profile,
  setProfile,
  profileArray,
  handleAddUpdateStaff,
  selectedStaffForViewEdit,
  selectedStaffForViewEditType,
}) => {
  const t = useTranslation();

  return (
    <>
      <CustomTextInput
        heading={t('UserName')}
        placeholder={t('EnterFullName')}
        value={fullName}
        onChangeText={setFullName}
        type="text"
        width="95%"
        required={true}
        editable={selectedStaffForViewEditType == 'edit'}
      />
      <CustomTextInput
        heading={t('email')}
        placeholder={t('enterEmail')}
        value={email}
        onChangeText={setEmail}
        type="email"
        width="95%"
        required={true}
        editable={selectedStaffForViewEditType == 'edit'}
      />
      <MobileNumberInput
        heading={t('mobileNo')}
        value={phone}
        onChangePhone={setPhone}
        selectedCode={selectedCode}
        onChangeCode={setSelectedCode}
        countries={countryArr}
        codeDisable={true}
        required={true}
        dropdown={true}
        width="95%"
        editable={selectedStaffForViewEditType == 'edit'}
        inboxPlaceHolder={t('enterNumber')}
      />
      {!selectedStaffForViewEdit && (
        <CustomTextInput
          heading={t('password')}
          placeholder={t('enterPassword')}
          value={password}
          onChangeText={setPassword}
          type="password"
          width="95%"
          required={true}
          editable={selectedStaffForViewEditType == 'edit'}
        />
      )}
      <CustomDropdown
        heading={t('SelectProfile')}
        placeholder={t('Select')}
        selectedValue={profile}
        onValueChange={setProfile}
        width="95%"
        type="Staff"
        required={true}
        options={profileArray || []}
        editable={selectedStaffForViewEditType == 'edit'}
        containerstyle={{
          marginVertical:'2%'
        }}
      />
      {selectedStaffForViewEditType == 'edit' && (
        <CustomButton
          title={
            !selectedStaffForViewEditType == 'edit'
              ? t('AddStaff')
              : t('UpdateStaff')
          }
          onPress={() => {
            handleAddUpdateStaff();
          }}
          backgroundColor={Colors.blue}
          textColor={Colors.white}
          width="95%"
          marginVertical="7%"
        />
      )}
    </>
  );
};

export default StaffCreation;
