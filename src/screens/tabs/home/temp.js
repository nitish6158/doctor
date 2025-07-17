                <View style={HomeStyles.details}>
                  <View style={HomeStyles.imageArea}>
                    <View style={HomeStyles.curverHolder}>
                      <View style={HomeStyles.imageCurve}>
                        <Image
                          source={
                            props?.userData?.image &&
                            props?.userData?.image != ''
                              ? {uri: userProfilePicture}
                              : Images.Thumbnail
                          }
                          style={HomeStyles.doctorImageNew}
                          onLoadStart={() => setImageInProgress(true)}
                          onLoadEnd={() => setImageInProgress(false)}
                        />
                        {imageInProgress && (
                          <ActivityIndicator
                            size="large"
                            color={Colors.white}
                            style={[
                              HomeStyles.doctorImageNew,
                              {
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                justifyContent: 'center',
                                alignItems: 'center',
                              },
                            ]}
                          />
                        )}
                      </View>
                    </View>
                  </View>
                  <View style={HomeStyles.textContainer}>
                    {props?.userData && (
                      <Text
                        style={[HomeStyles.doctorName, {flexWrap: 'wrap'}]}
                        numberOfLines={2}>
                        {`${t('DoctorTitle')} ${capitalize(
                          props?.userData?.firstName,
                        )} ${capitalize(props?.userData?.lastName)}`}
                      </Text>
                    )}
                    <View style={HomeStyles.specialityContainer}>
                      <Text style={HomeStyles.speciality}>
                        {props?.userData?.specialization}
                      </Text>
                    </View>
                  </View>
                </View>