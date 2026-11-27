import {
  WindowWidth as wp,
  Colors,
  ResponsiveFont,
  Fonts,
} from '../../../../../assets';
import {StyleSheet} from 'react-native';

export const AccessStyles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  topView: {
    flex: 1.5,
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
  },
  bottomView: {
    flex: 8.5,
  },
  floaterContainer: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    alignItems: 'center',
    borderTopRightRadius: 30,
    borderTopLeftRadius: 30,
    backgroundColor: Colors.white,
    paddingVertical: '2%',
  },
  tabNameContainer: {
    width: '65%',
    alignItems: 'center',
    alignItems: 'flex-start',
  },
  tabNameContainer1: {
    width: '42%',
    alignItems: 'center',
    alignItems: 'flex-start',
  },
  permissionHeading: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(14),
    marginTop: '4%',
    marginBottom: '2%',
    color: Colors.black,
  },
  permissionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: '1.5%',
    width: (wp * 95) / 100,
    borderWidth: 1.5,
    borderColor: Colors.borderColor,
    paddingVertical: (wp * 3.3) / 100,
    borderRadius: 13,
  },
  permissionLabel: {
    fontSize: ResponsiveFont(14),
    color: Colors.black,
    fontFamily: Fonts.Regular,
    lineHeight: ResponsiveFont(17.5),
    marginLeft: '3%',
  },
  buttonStyle: {
    marginTop: '8%',
    width: '100%',
  },
  NoAccessContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    flex: 1,
  },
  accessIcon: {
    width: (wp * 45) / 100,
    height: (wp * 45) / 100,
  },
  NoAddedAccess: {
    fontFamily: Fonts.Medium,
    fontSize: ResponsiveFont(18),
    color: Colors.black,
    textAlign: 'center',
    width: '70%',
  },
  card: {
    width: (wp * 95) / 100,
  },
  listingcard: {
    width: (wp * 95) / 100,
    alignItems: 'center',
    borderRadius: (wp * 3) / 100,
    borderColor: Colors.light_blue2,
    backgroundColor: Colors.white,
    borderWidth: (wp * 0.5) / 100,
    marginVertical: (wp * 1.5) / 100,
  },
  cardUpper: {
    width: '100%',
    flexDirection: 'row',
  },
  cardUpper2: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: '2%',
  },
  cardUpper3: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: '4%',
  },
  cardContactCont: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: '2%',
  },
  contactIcon: {
    width: (wp * 6) / 100,
    height: (wp * 6) / 100,
    resizeMode: 'contain',
  },
  contactValue: {
    fontFamily: Fonts.Medium,
    fontSize: ResponsiveFont(12),
    color: Colors.contact,
    marginLeft: '2%',
  },
  cardDetailHolder: {
    width: '80%',
    paddingVertical: '2%',
    paddingHorizontal: '2%',
    // backgroundColor:"red"
  },
  cardSwitchHolder: {
    width: '20%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeading: {
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(16),
    color: Colors.black,
  },
  cardHeading3: {
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(16),
    color: Colors.black,
    marginHorizontal: '2%',
  },
  cardDiscription: {
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(12),
    color: Colors.light_gray2,
  },
  saprator: {
    borderBottomWidth: (wp * 0.5) / 100,
    borderColor: Colors.light_blue2,
    marginVertical: 2,
    width: '95%',
  },
  sapratorVertical: {
    borderLeftWidth: (wp * 0.25) / 100,
    borderRightWidth: (wp * 0.25) / 100,
    borderColor: Colors.light_blue2,
  },
  viewEditCont: {
    width: (wp * 95) / 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: '2%',
  },
  viewEditCont4: {
    width: (wp * 95) / 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: '2%',
  },
  box: {
    backgroundColor: Colors.boxBack,
    borderRadius: (wp * 2) / 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: '2%',
    paddingHorizontal: '4%',
  },
  statusIcon: {
    width: (wp * 4) / 100,
    height: (wp * 4) / 100,
    resizeMode: 'contain',
  },
  viewEditButtonArea: {
    width: '48%',
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor:"yellow",
    paddingVertical: '2%',
  },
  buttonText: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(12),
    color: Colors.black,
    textAlign: 'center',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    paddingVertical: '5%',
    width: '100%',
    alignItems: 'center',
  },
  header: {
    flex: 1,
  },
  adder: {
    width: (wp * 12) / 100,
    height: (wp * 12) / 100,
    resizeMode: 'contain',
  },
  adderCont: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    zIndex: 999,
  },

  header5: {
    position: 'relative',
    justifyContent: 'center',
  },
  backIconContainer: {
    position: 'absolute',
    left: 0,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  backIcon: {
    width: (wp * 5) / 100,
    height: (wp * 5) / 100,
    resizeMode: 'contain',
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabName: {
    fontFamily: Fonts.Medium,
    fontSize: ResponsiveFont(22),
    color: Colors.white,
  },
  NoDataFoundContainer: {
    paddingVertical: '45%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  NoDataFound: {
    width: (wp * 40) / 100,
    height: (wp * 40) / 100,
    resizeMode: 'contain',
  },
  slotTextCont:{
    width:"95%"
  },
  slotText2: {
   fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(13),
    lineHeight: ResponsiveFont(17.5),
    color: Colors.black,
    textAlign:'left',
  },
});
