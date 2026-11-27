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
import {ToggleButton} from '../../../../../components/button';
import {AccessStyles} from './AccessStyles';
import {Loader} from '../../../../../components/modal';
import {Switch} from 'react-native-paper';
const AllStaff = ({
  allStaffData = [],
  loading = false,
  onPressViewEditStaff,
  permissions,
  setAlertModalVisible,
  doctorStaff,
  onPressSwitch,
}) => {
  const t = useTranslation();
  const renderRoles = ({item}) => {
    return (
      <View style={AccessStyles.listingcard}>
        <View style={AccessStyles.cardUpper}>
          <View style={AccessStyles.cardDetailHolder}>
            <Text style={AccessStyles.cardHeading}>{item.userName}</Text>
            <Text style={AccessStyles.cardDiscription}>{item.profile}</Text>
          </View>
          {/* <View style={AccessStyles.cardSwitchHolder}>
            <TouchableOpacity
              style={{}}
              onPress={() => onPressSwitch(item)}>
              <Switch
                value={item?.status == 1}
                // onValueChange={()=>onPressSwitch(item)}
                trackColor={{false: Colors.gray, true: Colors.blue}}
                thumbColor={
                  item?.status == 1 ? Colors.white : Colors.light_gray
                }
              />
              
            </TouchableOpacity>
          </View> */}
          <View style={AccessStyles.cardSwitchHolder}>
            <Switch
              value={item?.status == 1}
              onValueChange={() => onPressSwitch(item)} // direct toggle
              trackColor={{false: Colors.gray, true: Colors.blue}}
              thumbColor={item?.status == 1 ? Colors.white : Colors.light_gray}
            />
          </View>
        </View>

        <View style={AccessStyles.cardUpper2}>
          <View style={AccessStyles.cardContactCont}>
            <Image
              source={Images.contactEmail}
              style={AccessStyles.contactIcon}
            />
            <Text style={AccessStyles.contactValue}>{item.email}</Text>
          </View>
         { item.mobileNo && <View style={AccessStyles.cardContactCont}>
            <Image
              source={Images.contactPhone}
              style={AccessStyles.contactIcon}
            />
            <Text style={AccessStyles.contactValue}>{item.mobileNo}</Text>
          </View>}
        </View>

        <View style={AccessStyles.saprator} />
        <View style={AccessStyles.viewEditCont}>
          <TouchableOpacity
            onPress={() => {
              if (doctorStaff) {
                if (permissions?.['setaccess']?.update === true) {
                  onPressViewEditStaff(item, 'edit');
                } else {
                  setAlertModalVisible(true);
                  return false;
                }
              } else {
                onPressViewEditStaff(item, 'edit');
              }
            }}
            style={AccessStyles.viewEditButtonArea}>
            <Text
              style={[AccessStyles.buttonText, {fontFamily: Fonts.SemiBold}]}>
              {t('Edit')}
            </Text>
          </TouchableOpacity>

          <View style={AccessStyles.sapratorVertical} />

          <TouchableOpacity
            onPress={() => {
              onPressViewEditStaff(item, 'view');
            }}
            style={AccessStyles.viewEditButtonArea}>
            <Text style={[AccessStyles.buttonText, {color: Colors.blue}]}>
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
          {allStaffData?.length > 0 ? (
            <>
              <FlatList
                data={allStaffData}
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

export default AllStaff;
