import { StyleSheet } from 'react-native';

import {
  verticalScale,
  horizontalScale,
  verticalMarginScale,
  fontScale,
  radiusScale,
  horizontalMarginScale,
} from '../../../utility/DimensionConstant';
import { WindowHeight as hp, WindowWidth as wp, ResponsiveFont, Colors, Fonts } from '../../../assets';

const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
  },
  patientImage: {
    width: (wp * 24) / 100,
    height: (wp * 24) / 100,
    borderRadius: 5,
    marginRight: 15,
  },
  header: {
    height: verticalScale(100),
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    width: '80%',
    marginTop: verticalMarginScale(10),
  },
  headertemp: {
    paddingBottom: wp * 10 / 100,
  },
  header5: {
    position: 'relative',
    justifyContent: 'center'
  },
  timerText: {
    fontFamily: Fonts.Medium,
    fontSize: fontScale(14),
    color: Colors.black,
  },
  resumeModalContainer: {
    flexDirection: 'row',
    marginTop: verticalScale(30),
    width: '100%',
    justifyContent: 'space-between',
  },
  headerTxt: {
    fontSize: fontScale(22),
    // fontFamily: Fonts.Bold,
    marginLeft: verticalScale(74),
    fontFamily: Fonts.Medium,
    // fontSize: ResponsiveFont(22),
    color: Colors.white,
  },
  subContainer: {
    backgroundColor: Colors.white,
    // width:horizontalScale(430),
    height: verticalScale(730),
    borderTopRightRadius: 40,
    borderTopLeftRadius: 40,
    padding: 20,
  },
  appointmentNotFoundImage: {
    width: horizontalScale(100),
    height: verticalScale(100),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: verticalScale(400),
  },
  emptyText: {
    fontSize: fontScale(16),
    fontFamily: Fonts.SemiBold,
    color: '#6C8493',
    marginTop: verticalMarginScale(20),
    textAlign: 'center',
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
    fontSize: fontScale(14),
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
  tabsContainer123: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
  },
  midLine1: {
    width: horizontalScale(450),
    height: verticalScale(1),
    backgroundColor: '#E5ECFF',
    marginVertical: verticalMarginScale(5),
  },
  reasion: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(14),
    color: Colors.blue
  },
  image: {
    width: '37%',
    height: verticalScale(109),
    borderRadius: radiusScale(14),
  },
  infoContainer: {
    width: '63%',
    // height: verticalScale(109),
    justifyContent: 'space-between',
    marginLeft: horizontalScale(4),
  },
  doctor: {
    fontSize: fontScale(16),
    fontFamily: Fonts.Bold,
    lineHeight: 17.6,
    width: '90%',
    marginVertical: '2%'
  },
  locationName: {
    fontSize: ResponsiveFont(14),
    fontFamily: Fonts.Bold,
    lineHeight: 17.6,
    width: '90%',
    marginVertical: '2%'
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
    width: '90%',
    marginVertical: '2%'

  },
  upcoming: {
    width: horizontalScale(68),
    height: verticalScale(24),
    borderRadius: radiusScale(8),
    borderWidth: 0.5,
    borderColor: '#0099FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: '2%'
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
    lineHeight: 10,
    color: Colors.light_gray2,
    marginVertical: '2%'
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
  cancelButton1: {
    width: horizontalScale(150),
    height: verticalScale(45),
    borderRadius: radiusScale(9),
  },
  rescheduleButton1: {
    width: horizontalScale(185),
    height: verticalScale(45),
    borderRadius: radiusScale(9),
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
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: radiusScale(25),
    marginTop: verticalScale(10),
    // width:'30%',
    // alignItems:'center'
     marginRight: 5, // 👈 add this

  },
  unslectedTab: {
    backgroundColor: Colors.light_gray,
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: radiusScale(25),
    marginTop: verticalScale(10),
      marginRight: 5, // 👈 add this

    // width:'30%',
    // alignItems:'center'
  },
  adress: {
    height: verticalScale(18),
    width: horizontalScale(18),
    marginTop: horizontalScale(5),
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticalMarginScale(20),
    width: '100%',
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
  flexdrctnRow: {
    flexDirection: 'row',
    width: '100%',
    alignItems: 'flex-start',
    // justifyContent:'center',
  },
  nameView: {
    alignItems: 'center',
    justifyContent: 'space-between',
    // backgroundColor: 'gray'
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 153, 255, 0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  cross: {
    width: horizontalScale(40),
    height: verticalScale(40),
    marginBottom: verticalMarginScale(4),
  },
  modalContent: {
    backgroundColor: 'white',
    // padding: 20,
    // borderRadius: radiusScale(30),
    borderTopRightRadius: radiusScale(25),
    borderTopLeftRadius: radiusScale(25),
    width: '100%',
    // height: '85%',
    paddingVertical: verticalScale(30),
    paddingHorizontal: horizontalScale(20),
    alignItems: 'center',
  },
  cancelImage: {
    width: horizontalScale(100),
    height: verticalScale(105),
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
  dropDownIcon: {
    width: horizontalScale(16),
    height: verticalScale(16),
    marginLeft: horizontalScale(10),
  },
  qustionopenclose: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: verticalMarginScale(10),
    paddingRight: horizontalScale(10),
    marginTop: verticalMarginScale(20),
  },
  prescriptioncard: {
    // width: horizontalScale(393),
    height: verticalScale(70),
    borderColor: '#C8E9FF',
    borderRadius: radiusScale(20),
    borderWidth: 1,
    marginVertical: verticalMarginScale(5),
    flexDirection: 'row',
    // justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(21),
    paddingHorizontal: horizontalScale(16),
  },
  rightContainer: {
    width: horizontalScale(250),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pdfIcon: {
    width: horizontalScale(40),
    height: verticalScale(40),
    marginRight: horizontalMarginScale(10),
  },
  pdfName: {
    fontFamily: Fonts.Bold,
    fontSize: fontScale(16),
    color: '#323232',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pdfTime: {
    fontFamily: Fonts.SemiBold,
    fontSize: fontScale(12),
    color: '#323232',
  },
  calendarIcon: {
    width: horizontalScale(12),
    height: verticalScale(12),
    marginRight: horizontalMarginScale(5),
  },
  downloadContainer: {
    width: horizontalScale(40),
    height: verticalScale(40),
    borderRadius: radiusScale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadIcon: {
    width: horizontalScale(40),
    height: verticalScale(40),
    borderRadius: radiusScale(10),
  },
  otpInput: {
    width: verticalScale(50),
    height: verticalScale(55),
    borderBottomWidth: 1,
    borderRightWidth: 0.5,
    borderLeftWidth: 0.5,
    borderTopWidth: 0.1,
    borderColor: Colors.gray,
    textAlign: 'center',
    fontSize: fontScale(20),
    borderRadius: radiusScale(10),
    fontFamily: Fonts.Medium,
    backgroundColor: Colors.white,
  },
  timerContainer: {
    alignItems: 'center',
    width: '100%',
    justifyContent: 'center',
    marginTop: verticalMarginScale(20),
  },
  cancellationText: {
    fontFamily: Fonts.Regular,
    fontSize: fontScale(12),
    color: '#292D32',
  },
  cancellationContainer: {
    borderBottomWidth: 1,
    borderRightWidth: 0.5,
    borderLeftWidth: 0.5,
    borderTopWidth: 0.2,
    borderColor: '#C6D3E7',
    width: '100%',
    marginTop: verticalScale(10),
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(10),
    borderRadius: radiusScale(10),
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
    width: wp * 5 / 100,
    height: wp * 5 / 100,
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
  


   header123: {
        // flex: 1,
        // backgroundColor:"red"
        paddingVertical:"5%"
    },
    header5123: {
        position: 'relative',
        justifyContent: 'center'
    },
    backIconContainer123: {
        position: 'absolute',
        left: 0,
        paddingHorizontal: 16,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    backIcon123: {
        width: wp * 5 / 100,
        height: wp * 5 / 100,
        resizeMode: 'contain',
    },
    centerContainer123: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabName123: {
        fontFamily: Fonts.Medium,
        fontSize: ResponsiveFont(22),
        color: Colors.white,
    },
});
export default styles;
