import pathlib

def mk(prefix: str, i: int) -> str:
    raw = f"{prefix}{i:05d}"
    return raw.ljust(24, "0")[:24]

P = mk("P", 1)
MAIN = mk("M", 1)
QKGROUP = mk("M", 2)
RESGROUP = mk("M", 3)
PRODP = mk("M", 4)

TARGET = mk("T", 1)
SRC = mk("S", 1)
FRW = mk("S", 2)
RES = mk("S", 3)

TBLDCFG = mk("L", 1)
PLCFG = mk("L", 2)
TBLDCFG_D = mk("C", 1)
TBLDCFG_R = mk("C", 2)
PLCFG_D = mk("C", 3)
PLCFG_R = mk("C", 4)

files = {
    "APP_MODEL": ("AppModel.swift", "AppModel.swift", "sourcecode.swift"),
    "GLASS": ("GlassShell.swift", "GlassShell.swift", "sourcecode.swift"),
    "WEBVIEW": ("WebView.swift", "WebView.swift", "sourcecode.swift"),
    "APPMAIN": ("QingKeApp.swift", "QingKeApp.swift", "sourcecode.swift"),
}
asset = ("Assets.xcassets", "Assets.xcassets", "folder.assetcatalog")
webf = ("Web", "Web", "folder")

bids = {}
fids = {}
for i, k in enumerate(files):
    bids[k] = mk("B", 100 + i)
    fids[k] = mk("F", 100 + i)
bid_asset = mk("B", 200)
fid_asset = mk("F", 200)
bid_web = mk("B", 201)
fid_web = mk("F", 201)
fappref = mk("F", 300)

def build_settings_target():
    return """\
			INFOPLIST_KEY_CFBundleDisplayName = 晴课;
			GENERATE_INFOPLIST_FILE = YES;
			CODE_SIGN_STYLE = Automatic;
			TARGETED_DEVICE_FAMILY = 2;
			SWIFT_VERSION = 5.0;
			IPHONEOS_DEPLOYMENT_TARGET = 26.0;
			PRODUCT_BUNDLE_IDENTIFIER = com.qingke.study;
			PRODUCT_NAME = "$(TARGET_NAME)";
			ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;
			LD_RUNPATH_SEARCH_PATHS = "$(inherited) @executable_path/Frameworks @loader_path/Frameworks";
			ENABLE_USER_SCRIPT_SANDBOXING = NO;
			INFOPLIST_KEY_UIApplicationSceneManifest_Generation = YES;
			INFOPLIST_KEY_UISupportedInterfaceOrientations~ipad = "UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight";
			INFOPLIST_KEY_UISupportedInterfaceOrientations = "UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight";
			INFOPLIST_KEY_UIRequiresFullScreen = YES;
			INFOPLIST_KEY_NSCameraUsageDescription = "晴课用于拍摄题目并发送给你配置的学习助手。";
			INFOPLIST_KEY_NSPhotoLibraryUsageDescription = "晴课仅在你选择照片并发送给学习助手时访问所选图片。";
"""

def project_settings(extra=""):
    return f"""
			ENABLE_STRICT_OBJC_MSGSEND = YES;
			GCC_NO_COMMON_BLOCKS = YES;
			IPHONEOS_DEPLOYMENT_TARGET = 26.0;
			SWIFT_VERSION = 5.0;
{extra}"""

file_refs = []
for i, (name, path, lkt) in enumerate(files.values()):
    file_refs.append(f"\t\t\t{fids[list(files)[i]]} = {{fileEncoding = 4; lastKnownFileType = {lkt}; name = {name}; path = {path}; sourceTree = \"<group>\";}};")
asset_ref = f"\t\t\t{fid_asset} = {{lastKnownFileType = folder.assetcatalog; path = {asset[1]}; sourceTree = \"<group>\";}};"
web_ref = f"\t\t\t{fid_web} = {{lastKnownFileType = folder; name = Web; path = {webf[1]}; sourceTree = \"<group>\";}};"
app_ref = f"\t\t\t{fappref} = {{explicitFileType = wrapper.application; includeInIndex = 0; path = QingKe.app; sourceTree = BUILT_PRODUCTS_DIR;}};"

build_files = []
for i, k in enumerate(files):
    build_files.append(f"\t\t\t{bids[k]} = {{fileRef = {fids[k]}; path = {files[k][0]}; sourceTree = \"<group>\";}};")
build_files.append(f"\t\t\t{bid_asset} = {{fileRef = {fid_asset};}};")
build_files.append(f"\t\t\t{bid_web} = {{fileRef = {fid_web};}};")

pbxproj = f"""// !$*UTF8*!
// 晴课 · 原生液态玻璃外壳
ObjectVersion = 56;
{P} = {{
	archiveVersion = 1;
	classes = {{
	}};
	objectVersion = 56;
	objects = {{

/* Begin PBXBuildFile section */
{chr(10).join(build_files)}
/* End PBXBuildFile section */

/* Begin PBXFileReference section */
{chr(10).join(file_refs)}
{asset_ref}
{web_ref}
{app_ref}
/* End PBXFileReference section */

/* Begin PBXGroup section */
		{MAIN} = {{children = ({QKGROUP}, {RESGROUP}, {PRODP}); sourceTree = \"<group>\";}};
		{QKGROUP} = {{children = ({', '.join([fids[k] for k in files]) + ',' + fid_asset}); name = QingKe; path = QingKe; sourceTree = \"<group>\";}};
		{RESGROUP} = {{children = ({fid_web},); name = Resources; path = Resources; sourceTree = \"<group>\";}};
		{PRODP} = {{children = ({fappref},); name = Products; sourceTree = \"<group>\";}};
/* End PBXGroup section */

/* Begin PBXNativeTarget section */
		{TARGET} = {{
			buildConfigurationList = {TBLDCFG};
			buildPhases = ({SRC}, {FRW}, {RES});
			buildRules = (
			);
			dependencies = (
			);
			name = QingKe;
			productName = QingKe;
			productReference = {fappref};
			productType = "com.apple.product-type.application";
		}};
/* End PBXNativeTarget section */

/* Begin PBXProject section */
		{P} = {{
			attributes = {{
				BuildIndependentTargetsInParallel = 1;
				LastSwiftUpdateXcode = 2600;
				LastUpgradeCheck = 2600;
			}};
			buildConfigurationList = {PLCFG};
			compatibilityVersion = "Xcode 15.0";
			developmentRegion = en;
			hasScannedForIncludes = 0;
			knownRegions = (
				en,
				Base,
				"zh-Hans",
			);
			mainGroup = {MAIN};
			productRefGroup = {PRODP};
			projectDirPath = "";
			projectRoot = "";
			targets = ({TARGET},);
		}};
/* End PBXProject section */

/* Begin PBXResourcesBuildPhase section */
		{RES} = {{
			buildActionMask = 2147483647;
			files = ({bid_asset}, {bid_web});
			runOnlyForDeploymentPostprocessing = 0;
		}};
/* End PBXResourcesBuildPhase section */

/* Begin PBXSourcesBuildPhase section */
		{SRC} = {{
			buildActionMask = 2147483647;
			files = ({', '.join([bids[k] for k in files])});
			runOnlyForDeploymentPostprocessing = 0;
		}};
/* End PBXSourcesBuildPhase section */

/* Begin XCBuildConfiguration section */
		{TBLDCFG_D} = {{
			buildSettings = {{
{build_settings_target()}
			}};
			name = Debug;
		}};
		{TBLDCFG_R} = {{
			buildSettings = {{
{build_settings_target().replace('ENABLE_USER_SCRIPT_SANDBOXING = NO;','ENABLE_USER_SCRIPT_SANDBOXING = NO; SWIFT_OPTIMIZATION_LEVEL = -O;')}
			}};
			name = Release;
		}};
		{PLCFG_D} = {{
			buildSettings = {{
{project_settings()}
			}};
			name = Debug;
		}};
		{PLCFG_R} = {{
			buildSettings = {{
{project_settings('SWIFT_OPTIMIZATION_LEVEL = -O;')}
			}};
			name = Release;
		}};
/* End XCBuildConfiguration section */

/* Begin XCConfigurationList section */
		{TBLDCFG} = {{
			buildConfigurations = ({TBLDCFG_D}, {TBLDCFG_R});
			defaultConfigurationIsVisible = 0;
			defaultConfigurationName = Release;
		}};
		{PLCFG} = {{
			buildConfigurations = ({PLCFG_D}, {PLCFG_R});
			defaultConfigurationIsVisible = 0;
			defaultConfigurationName = Release;
		}};
/* End XCConfigurationList section */

	}};
	rootObject = {P};
}}
"""

pathlib.Path("QingKeNative.xcodeproj/project.pbxproj").write_text(pbxproj)
print("wrote", len(pbxproj))
