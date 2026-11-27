// DashboardSection.js
import React from 'react';
import { View, Text, Image } from 'react-native';
import { CustomButton } from '../../../../components/button';
import { Images } from '../../../../assets';
import { HomeStyles } from '../HomeStyles';

export const DashboardSection = ({
  countObject,
  navigation,
  t,
  doctorStaff,
  doctorStaffResponse,
  setModalVisible,
  permissions,
  setSubHeading,
  chatDataLength,
}) => (
  <View style={HomeStyles.customStylesforFloting}>
    <View style={HomeStyles.dashboardtextContainer}>
      <Text style={HomeStyles.dashboardtext}>{t('Dashboard')}</Text>
    </View>
    <View style={HomeStyles.dashboardItemContainer}>
      {[
        {
          icon: Images.icon_firstAddBox,
          label: 'Consultations',
          total: countObject?.total || 0,
          subTotal: countObject?.completed || 0,
          subLabel: 'Completed',
          navigateTo: 'MyAppointment',
          type: 'appointment',
          access:
            doctorStaff && doctorStaff === true
              ? permissions?.['appointment']?.view === true
              : true,
        },
        {
          icon: Images.icon_chat2,
          label: 'patients',
          total: chatDataLength,
          subTotal: chatDataLength,
          subLabel: 'New',
          navigateTo: 'PatientChatScreen',
          type: 'chat',
          access:
            doctorStaff && doctorStaff === true
              ? permissions?.['mychatcallhistory']?.view === true
              : true,
        },
      ].map((item, idx) => (
        <View key={idx} style={HomeStyles.dashboardBox}>
          <View style={HomeStyles.dashboardBoxTitleContainer}>
            <View style={HomeStyles.dashboardBoxIconContainer}>
              <Image source={item.icon} style={HomeStyles.firstAddBoxIcon} />
            </View>
            <Text style={HomeStyles.boxHeadingText}>{t(item.label)}</Text>
          </View>
          {item?.type == 'appointment' ?
            <View style={HomeStyles.dashboardUnderBox}>
              <View style={[HomeStyles.totalArea, { width: '39.5%' }]}>
                <Text style={HomeStyles.totalText}>{t('Total')}</Text>
                <Text style={HomeStyles.totalValue}>{item.total}</Text>
              </View>
              <View style={HomeStyles.column}></View>
              <View style={[HomeStyles.totalArea, { width: '59.5%' }]}>
                <Text style={HomeStyles.totalText}>{t(item.subLabel)}</Text>
                <Text style={HomeStyles.totalValue}>{item.subTotal}</Text>
              </View>
            </View>
            :
            <View style={HomeStyles.dashboardUnderBox}>
              <View style={[HomeStyles.totalArea, { width: '39.5%' }]}>
                <Text style={HomeStyles.totalText}>{t('Total')}</Text>
                <Text style={HomeStyles.totalValue}>{item.total}</Text>
              </View>
              {/* <View style={HomeStyles.column}></View>
              <View style={[HomeStyles.totalArea, { width: '59.5%' }]}>
                <Text style={HomeStyles.totalText}>{t(item.subLabel)}</Text>
                <Text style={HomeStyles.totalValue}>{item.subTotal}</Text>
              </View> */}
            </View>
          }
          <CustomButton
            title={t('ViewMore')}
            width="100%"
            height={'20%'}
            textStyle={HomeStyles.buttonTextStyle}
            type={'home'}
            onPress={() => {
              if (item?.access) {
                navigation.navigate(item.navigateTo);
              } else {
                setSubHeading(t('NoPermissionForThisAction'));
                setModalVisible(true);
              }
            }}
          />
        </View>
      ))}
    </View>
  </View>
);
