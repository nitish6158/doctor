import {StyleSheet} from 'react-native';

import {
  verticalScale,
  horizontalScale,
  verticalMarginScale,
  fontScale,
  radiusScale,
} from '../../../utility/DimensionConstant';
import {Colors, Fonts} from '../../../assets';
const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
  },
  header: {
    height: verticalScale(100),
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    width: '80%',
    marginTop: verticalMarginScale(10),
    // backgroundColor:"red"
  },
  headerTxt: {
    color: '#FFFFFF',
    fontSize: fontScale(22),
    fontFamily: Fonts.Bold,
  },
  subContainer: {
    backgroundColor: Colors.white,
    // width:horizontalScale(430),
    height: verticalScale(730),
    borderTopRightRadius: 40,
    borderTopLeftRadius: 40,
    padding: 20,
  },
  tabsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(5), // or use margin on items
    justifyContent: 'flex-start', // align from left
    marginBottom: verticalMarginScale(15),
  },
  tabs: {
    color: Colors.gray,
    fontSize: fontScale(16),
    fontFamily: Fonts.Bold,
    lineHeight: 22,
  },
  activeTab: {
    color: Colors.white,
  },
  indicatorWrapper: {
    height: 3,
    backgroundColor: '#E0E0E0',
    marginTop: 5,
  },
  indicator: {
    height: 3,
    width: 95,
    backgroundColor: '#007BFF',
    position: 'absolute',
    bottom: 0,
  },
  card: {
    // height: verticalScale(215),
    // width: horizontalScale(340),
    backgroundColor: '#FFFFFF',
    // padding: 16,
    paddingVertical: verticalScale(15),
    paddingHorizontal: horizontalScale(16),
    borderRadius: radiusScale(20),
    marginVertical: verticalMarginScale(10),
    borderWidth: 1,
    borderColor: '#C8E9FF',
  },
  topView: {
    flexDirection: 'row',
  },
  bottomView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  midLine: {
    width: horizontalScale(310),
    height: verticalScale(1),
    backgroundColor: '#E5ECFF',
    marginVertical: verticalMarginScale(15),
  },
  image: {
    width: horizontalScale(109),
    height: verticalScale(109),
    borderRadius: radiusScale(14),
    marginRight: horizontalScale(15),
  },
  infoContainer: {
    width: '60%',
    height: verticalScale(109),

    justifyContent: 'space-between',
  },
  doctor: {
    fontSize: fontScale(16),
    fontFamily: Fonts.Bold,
    lineHeight: 17.6,
  },
  mid: {
    flexDirection: 'row',
    marginTop: verticalMarginScale(15),
    justifyContent: 'space-between',
    alignItems: 'center',
    // backgroundColor:'grey',
  },
  msgTxt: {
    fontSize: fontScale(12),
    fontFamily: Fonts.Regular,
    lineHeight: 13.2,
    color: Colors.gray,
  },
  upcoming: {
    width: horizontalScale(68),
    height: verticalScale(24),
    borderRadius: radiusScale(8),
    borderWidth: 0.5,
    borderColor: '#0099FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  upcomingTxt: {
    fontSize: fontScale(10),
    fontFamily: Fonts.SemiBold,
    lineHeight: 17,
    color: '#0099FF',
  },
  time: {
    // width: horizontalScale(106),
    height: verticalScale(13),
    fontSize: fontScale(12),
    fontFamily: Fonts.Regular,
    lineHeight: 13.2,
    color: '#555B6C',
    // marginVertical: verticalMarginScale(10),
  },
  msgContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  msg: {
    width: horizontalScale(56),
    height: verticalScale(60),
  },
  cancelButton: {
    width: horizontalScale(145),
    height: verticalScale(33),
    borderRadius: radiusScale(9),
    backgroundColor: '#FFE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: fontScale(14),
    fontFamily: Fonts.SemiBold,
    lineHeight: 17.5,
    color: '#E74424',
  },
  rescheduleButton: {
    width: horizontalScale(155),
    height: verticalScale(33),
    borderRadius: radiusScale(9),
    backgroundColor: '#0099FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  join: {
    // width: horizontalScale(145),
    height: verticalScale(33),
    borderRadius: radiusScale(9),
    backgroundColor: '#0099FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rescheduleText: {
    fontSize: fontScale(14),
    fontFamily: Fonts.Medium,
    lineHeight: 17.5,
    color: '#FFFFFF',
  },
  slectedTab: {
    backgroundColor: Colors.font_blue,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: radiusScale(25),
    marginTop: verticalScale(10),
  },
  unslectedTab: {
    backgroundColor: Colors.light_gray,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: radiusScale(25),
    marginTop: verticalScale(10),
  },
  adress: {
    height: verticalScale(18),
    width: horizontalScale(18),
    marginRight: horizontalScale(5),
  },
  otpContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.upload_background, // Light blue
    borderRadius: radiusScale(10),
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: {
    fontSize: fontScale(18),
    color: Colors.font_blue, // Blue
    paddingHorizontal: horizontalScale(5),
    fontFamily: Fonts.Medium,
  },
  separator: {
    width: 1,
    height: 20,
    backgroundColor: Colors.font_blue, // Blue
    marginHorizontal: horizontalScale(2),
  },
  flexdrctnRow: {flexDirection: 'row'},
  nameView: {alignItems: 'center', justifyContent: 'space-between'},
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 153, 255, 0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  cross: {
    width: horizontalScale(59),
    height: verticalScale(56),
    marginBottom: verticalMarginScale(16),
  },
  modalContent: {
    backgroundColor: 'white',
    // padding: 20,
    borderRadius: radiusScale(30),
    width: '98%',
    // height: '85%',
    paddingVertical: verticalScale(30),
    paddingHorizontal: horizontalScale(20),
    alignItems: 'center',
  },
  cancelImage: {
    width: horizontalScale(111),
    height: verticalScale(118),
    marginBottom: verticalMarginScale(16),
  },
  questioncard: {
    borderRadius: radiusScale(20),
    padding: 10,
    borderColor: Colors.borderColor2,
    borderWidth: 1,
    marginTop: verticalScale(10),
  },
  indexview: {
    width: 35,
    height: 35,
    backgroundColor: '#C0E6FF',
    borderRadius: radiusScale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  indextext: {
    fontFamily: Fonts.Medium,
    fontSize: fontScale(20),
    color: Colors.font_blue,
  },
  questiontext: {
    fontFamily: Fonts.Medium,
    fontSize: fontScale(16),
    color: Colors.black,
    marginLeft: horizontalScale(10),
  },
  answertext: {
    fontFamily: Fonts.Bold,
    fontSize: fontScale(14),
    color: Colors.font_blue,
    marginTop: verticalScale(10),
  },
});
export default styles;
