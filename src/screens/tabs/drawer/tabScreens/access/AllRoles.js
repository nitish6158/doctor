import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { Images, WindowWidth as wp, Colors, Fonts } from '../../../../../assets';
import { useTranslation } from '../../../../../components/customhooks';
import { ToggleButton } from '../../../../../components/button';
import { AccessStyles } from './AccessStyles';
import { Loader } from '../../../../../components/modal';
import { Switch } from 'react-native-paper';
const AllRoles = ({
  loading = false,
  allRolesData,
  onPressViewEditRole,
  permissions,
  setAlertModalVisible,
  doctorStaff,
}) => {
  const t = useTranslation();

  const renderRoles = ({ item }) => {
    return (
      <View style={AccessStyles.listingcard}>
        <View style={AccessStyles.cardUpper}>
          <View style={AccessStyles.cardDetailHolder}>
            <Text style={AccessStyles.cardHeading}>{item.roleName}</Text>
            <Text style={AccessStyles.cardDiscription}>
              {item.roleDescription}
            </Text>
          </View>
          <View style={AccessStyles.cardSwitchHolder}>
            {/* <Switch
              value={item?.status === 1}
              onValueChange={() => {
                if (doctorStaff) {
                  if (
                    permissions?.['setaccess']?.update ===
                    true
                  ) {
                  } else {
                    setAlertModalVisible(true);
                    return false;
                  }
                } else {
                }
              }}
              trackColor={{ false: Colors.grey, true: Colors.blue }}
              thumbColor={item?.status ? Colors.white : Colors.light_gray}
            /> */}
          </View>
        </View>

        <View style={AccessStyles.saprator} />
        <View style={AccessStyles.viewEditCont}>
          <TouchableOpacity
            onPress={() => {
              if (doctorStaff) {
                if (
                  permissions?.['setaccess']?.update ===
                  true
                ) {
                  onPressViewEditRole(item, 'edit');
                } else {
                  setAlertModalVisible(true);
                  return false;
                }
              } else {
                onPressViewEditRole(item, 'edit');
              }
            }}
            style={AccessStyles.viewEditButtonArea}>
            <Text
              style={[AccessStyles.buttonText, { fontFamily: Fonts.SemiBold }]}>
              {t('Edit')}
            </Text>
          </TouchableOpacity>

          <View style={AccessStyles.sapratorVertical} />

          <TouchableOpacity
            onPress={() => {
              onPressViewEditRole(item, 'view');
            }}
            style={AccessStyles.viewEditButtonArea}>
            <Text style={[AccessStyles.buttonText, { color: Colors.blue }]}>
              {t('View')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <>
      {loading ? (
        <Loader visible={loading} />
      ) : (
        <>
          {allRolesData?.length > 0 ? (
            <>
              <FlatList
                data={allRolesData}
                renderItem={renderRoles}
                keyExtractor={item => item.id}
                contentContainerStyle={AccessStyles.listContainer}
                showsVerticalScrollIndicator={false}
              />
            </>
          ) : (
            <View style={AccessStyles.NoDataFoundContainer}>
              <Image
                source={Images.nodatafound}
                style={AccessStyles.NoDataFound}
              />
            </View>
          )}
        </>
      )}
    </>
  );
};

export default AllRoles;
